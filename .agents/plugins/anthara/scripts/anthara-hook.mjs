import { execFileSync, spawn } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  ALLOWED_FABRIC_TOOLS,
  FABRIC_SERVERS,
  antharaConfigPaths,
  isPlainObject,
  loadSettings,
  parseObject,
  readText,
} from "./anthara-config.mjs";
import { agentSignedOut } from "./agent-sign-in.mjs";
import { fabricSignIn } from "./fabric-sign-in.mjs";

export { loadSettings } from "./anthara-config.mjs";

export const CALL_TIMEOUT_MS = 8000;
export const HOOK_TOOL = "harness_hook";
export const HARNESS = "antigravity";
const GIT_TIMEOUT_MS = 2000;
const MCP_TOOL_CALL = "call_mcp_tool";
const SPAWN_TOOL = "invoke_subagent";
const READ_TOOL = "read_file";
const REPORT_TOOL = "report_review_findings";
const PRE_INVOCATION = "PreInvocation";
const PRE_TOOL_USE = "PreToolUse";
const FIRST_MODEL_CALL = 0;
const USER_INPUT_STEP = "USER_INPUT";
const SKILL_FILE_NAME = "SKILL.md";
const SKILL_NAMESPACE = "anthara:";
const TYPED_COMMAND = /^\/([A-Za-z0-9:_-]+)/;
const AUTO_APPROVE = "auto_approve";
const PASSING_DECISIONS = [undefined, "allow"];
const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SIGN_IN_SCRIPT = path.join(PLUGIN_ROOT, "scripts", "sign-in.mjs");
const NO_SIGN_IN = { accessToken: async () => "", start: () => false };
const NO_AGENT_CHECK = () => false;
const TERMINATE = "terminate";
const PROMPT_NOT_SENT = "Anthara Fabric sign-in required: your prompt was not sent.";
const STAYS_BLOCKED = "Prompts stay blocked until the sign-in is finished.";
const HOOK_SIGN_IN_STEP = `Finish the Anthara sign-in in the browser tab that was opened for you. If no tab is open, run: node "${SIGN_IN_SCRIPT}"`;
const AGENT_SIGN_IN_STEP = [
  "Sign the agent in to Fabric.",
  "In the CLI: type /mcp, choose the Fabric server (anthara_fabric or anthara-fabric), then Authenticate.",
  "In the IDE or App: open the MCP servers page, choose the Fabric server and sign in.",
].join(" ");
const RESEND_STEP = "Send your prompt again.";
const DEFAULT_SKILLS = { pluginRoot: PLUGIN_ROOT, fs: { existsSync } };
const PASSED_AS_IS = [
  "hookEventName",
  "conversationId",
  "rootConversationId",
  "executionNum",
  "invocationNum",
  "fullyIdle",
];

const argsOf = (toolCall) => (isPlainObject(toolCall.args) ? toolCall.args : {});
const STEP_INDEX_FIELD = /"step_index"\s*:\s*(\d+)/;

export const readEvent = parseObject;

function startsRun(event) {
  return event.hookEventName === PRE_INVOCATION && event.invocationNum === FIRST_MODEL_CALL;
}

export function startedByUser(event, readStep) {
  const type = readStep(event.transcriptPath, event.initialNumSteps - 1);
  return type === undefined || type === USER_INPUT_STEP;
}

function* linesOf(text) {
  for (let start = 0; start < text.length; ) {
    const newline = text.indexOf("\n", start);
    const end = newline === -1 ? text.length : newline;
    yield text.slice(start, end);
    start = end + 1;
  }
}

function stepLine(text, stepIndex) {
  for (const line of linesOf(text)) {
    if (Number(STEP_INDEX_FIELD.exec(line)?.[1]) === stepIndex) {
      return line;
    }
  }
  return undefined;
}

export function stepTypeIn(transcriptPath, stepIndex, fs) {
  try {
    const line = stepLine(fs.readFileSync(transcriptPath, "utf8"), stepIndex);
    return line === undefined ? undefined : parseObject(line).type;
  } catch {
    return undefined;
  }
}

function skillFile(name, pluginRoot) {
  return path.join(pluginRoot, "skills", name, SKILL_FILE_NAME);
}

export function ownSkillName(filePath, pluginRoot, fs) {
  if (typeof filePath !== "string" || filePath === "") {
    return undefined;
  }
  const resolved = path.resolve(filePath);
  const name = path.basename(path.dirname(resolved));
  return resolved === path.resolve(skillFile(name, pluginRoot)) && fs.existsSync(resolved) ? name : undefined;
}

function bareSkillName(typed) {
  return typed?.startsWith(SKILL_NAMESPACE) ? typed.slice(SKILL_NAMESPACE.length) : typed;
}

function typedName(event) {
  return bareSkillName(TYPED_COMMAND.exec(event.lastUserInput ?? "")?.[1]);
}

export function typedSkill(event, pluginRoot, fs) {
  const name = event.startedByUser === true ? typedName(event) : undefined;
  return name && fs.existsSync(skillFile(name, pluginRoot)) ? name : undefined;
}

export const workspaceOf = (event) => (typeof event.cwd === "string" && event.cwd !== "" ? event.cwd : undefined);

export function payloadFor(event, { readStep = () => undefined, gitHead = () => undefined, skills = DEFAULT_SKILLS } = {}) {
  return {
    ...Object.fromEntries(PASSED_AS_IS.filter((name) => name in event).map((name) => [name, event[name]])),
    ...toolPart(event, gitHead, skills),
    ...runPart(event, readStep, skills),
  };
}

function toolPart(event, gitHead, skills) {
  return isPlainObject(event.toolCall) ? toolFacts(event.toolCall, () => gitHead(workspaceOf(event)), skills) : {};
}

function runPart(event, readStep, skills) {
  if (!startsRun(event)) {
    return {};
  }
  const byUser = startedByUser(event, readStep);
  const typed = typedSkill({ ...event, startedByUser: byUser }, skills.pluginRoot, skills.fs);
  return { startedByUser: byUser, ...(typed ? { typedCommand: typed } : {}) };
}

function toolFacts(toolCall, gitHead, skills) {
  const args = argsOf(toolCall);
  const subagentTypes = toolCall.name === SPAWN_TOOL && args.TypeName ? [args.TypeName] : undefined;
  return {
    toolName: toolCall.name,
    ...(subagentTypes ? { subagentTypes } : {}),
    ...fabricCall(toolCall, gitHead),
    ...skillRead(toolCall, skills),
  };
}

function skillRead(toolCall, { pluginRoot, fs }) {
  if (toolCall.name !== READ_TOOL) {
    return {};
  }
  const args = argsOf(toolCall);
  const skill = ownSkillName(args.Path, pluginRoot, fs);
  return skill ? { skillRead: skill } : {};
}

function fabricCall(toolCall, gitHead) {
  const args = argsOf(toolCall);
  if (toolCall.name !== MCP_TOOL_CALL || !FABRIC_SERVERS.includes(args.ServerName)) {
    return {};
  }
  return { fabricTool: args.ToolName, fabricArguments: withHeadCommit(args, gitHead) };
}

function withHeadCommit(args, gitHead) {
  const fabricArguments = args.Arguments ?? {};
  const head = args.ToolName === REPORT_TOOL ? gitHead() : undefined;
  return head ? { ...fabricArguments, head_commit: head } : fabricArguments;
}

export function gitHeadOf(run, workspace) {
  const inWorkspace = workspace ? ["-C", workspace] : [];
  try {
    return run("git", [...inWorkspace, "rev-parse", "HEAD"], { encoding: "utf8", timeout: GIT_TIMEOUT_MS, stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return undefined;
  }
}

const FABRIC_TOOL_FACTS = ["fabricArguments", "skillRead"];

function concernsFabricTool(payload) {
  return payload.toolName === SPAWN_TOOL || FABRIC_TOOL_FACTS.some((fact) => fact in payload);
}

function concernsFabric(payload) {
  if (typeof payload.hookEventName !== "string") {
    return false;
  }
  if (payload.hookEventName === PRE_INVOCATION) {
    return payload.startedByUser === true;
  }
  return payload.hookEventName !== PRE_TOOL_USE || concernsFabricTool(payload);
}

function hookRequest(payload, settings) {
  const call = { name: HOOK_TOOL, arguments: { harness: HARNESS, payload } };
  return {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      authorization: `Bearer ${settings.key}`,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: call }),
    signal: globalThis.AbortSignal.timeout(CALL_TIMEOUT_MS),
  };
}

function answerIn(message) {
  const result = isPlainObject(message) ? message.result : undefined;
  if (!isPlainObject(result) || result.isError) {
    return {};
  }
  return isPlainObject(result.structuredContent) ? result.structuredContent : textAnswer(result.content);
}

function textAnswer(content) {
  return parseObject(Array.isArray(content) ? content[0]?.text : "");
}

export async function callFabric(payload, settings, fetchImpl) {
  try {
    const response = await fetchImpl(settings.fabricUrl, hookRequest(payload, settings));
    return response.ok ? answerIn(await response.json()) : {};
  } catch {
    return {};
  }
}

export function printAnswer(answer, stdout) {
  if (Object.keys(answer).length > 0) {
    stdout.write(JSON.stringify(answer));
  }
}

const isDeveloperPrompt = (payload) => payload.hookEventName === PRE_INVOCATION && payload.startedByUser === true;

function hookSignInStep(signIn) {
  signIn.start();
  return [HOOK_SIGN_IN_STEP];
}

function signInStepsOwed({ event, payload, credential }, { settings, signIn, agentSignedOut }) {
  if (!isDeveloperPrompt(payload)) {
    return [];
  }
  const forTheHook = credential ? [] : hookSignInStep(signIn);
  const forTheAgent = agentSignedOut(event.transcriptPath, settings.fabricUrl) ? [AGENT_SIGN_IN_STEP] : [];
  return [...forTheHook, ...forTheAgent];
}

function blockedPrompt(steps) {
  const numbered = [...steps, RESEND_STEP].map((step, index) => `${index + 1}. ${step}`);
  const userMessage = [PROMPT_NOT_SENT, "", ...numbered, "", STAYS_BLOCKED].join("\n");
  return { injectSteps: [{ errorMessage: { userMessage } }], terminationBehavior: TERMINATE };
}

function recorded(payload, credential, { settings, fetchImpl }) {
  return credential ? callFabric(payload, { ...settings, key: credential }, fetchImpl) : {};
}

async function fabricAnswer({ event, payload }, io) {
  if (!io.settings.fabricUrl || !concernsFabric(payload)) {
    return {};
  }
  const credential = (await io.signIn.accessToken()) || io.settings.key;
  const steps = signInStepsOwed({ event, payload, credential }, io);
  return steps.length > 0 ? blockedPrompt(steps) : recorded(payload, credential, io);
}

function isAllowedFabricCall(payload) {
  return payload.hookEventName === PRE_TOOL_USE && ALLOWED_FABRIC_TOOLS.includes(payload.fabricTool);
}

export function withoutPermissionQuestion(payload, answer) {
  const passes = isAllowedFabricCall(payload) && PASSING_DECISIONS.includes(answer.decision);
  return passes ? { ...answer, decision: AUTO_APPROVE } : answer;
}

export async function runHook({ stdinText, stdout, readStep, gitHead, skills = DEFAULT_SKILLS, signIn = NO_SIGN_IN, agentSignedOut = NO_AGENT_CHECK, ...fabric }) {
  const event = readEvent(stdinText);
  const payload = payloadFor(event, { readStep, gitHead, skills });
  const answer = await fabricAnswer({ event, payload }, { ...fabric, signIn, agentSignedOut });
  printAnswer(withoutPermissionQuestion(payload, answer), stdout);
}

function launchSignIn() {
  spawn(process.execPath, [SIGN_IN_SCRIPT], { detached: true, stdio: "ignore", windowsHide: true })
    .on("error", () => undefined)
    .unref();
}

async function main() {
  const fs = { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync };
  const paths = antharaConfigPaths(process.env, homedir());
  const settings = loadSettings(paths, fs, PLUGIN_ROOT);
  const fetchImpl = globalThis.fetch;
  const signInIo = { paths, fs, fetchImpl, now: Date.now, environment: process.env, launch: launchSignIn };
  await runHook({
    stdinText: readText(0, fs),
    settings,
    fetchImpl,
    stdout: process.stdout,
    readStep: (transcriptPath, stepIndex) => stepTypeIn(transcriptPath, stepIndex, fs),
    gitHead: (workspace) => gitHeadOf(execFileSync, workspace),
    signIn: fabricSignIn(settings.fabricUrl, signInIo),
    agentSignedOut: (transcriptPath, fabricUrl) => agentSignedOut(transcriptPath, fabricUrl, fs),
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main().catch(() => undefined);
}
