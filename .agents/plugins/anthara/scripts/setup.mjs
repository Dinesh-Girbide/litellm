import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import process from "node:process";
import { createInterface } from "node:readline";
import { URL, fileURLToPath } from "node:url";
import {
  ALLOWED_FABRIC_TOOLS,
  FABRIC_SERVER,
  OWNER_ONLY_FILE,
  antharaConfigPaths,
  isSecureAddress,
  writeOwnerOnly,
} from "./anthara-config.mjs";

export {
  ALLOWED_FABRIC_TOOLS,
  CHAIN_READ_TOOLS,
  LEDGER_TOOLS,
  OWNER_ONLY_DIRECTORY,
  OWNER_ONLY_FILE,
  REVIEW_READ_TOOLS,
} from "./anthara-config.mjs";

export const allowRule = (tool) => `mcp(${FABRIC_SERVER}/${tool})`;

export function antigravitySettingsPath(homeDirectory) {
  return join(homeDirectory, ".gemini", "antigravity-cli", "settings.json");
}

export function antigravityMcpConfigPath(homeDirectory) {
  return join(homeDirectory, ".gemini", "config", "mcp_config.json");
}

export function storeKey(key, paths, fs) {
  const trimmed = key.trim();
  if (!trimmed) {
    throw new Error("No telemetry key was given; nothing was saved.");
  }
  writeOwnerOnly(paths.keyFile, `${trimmed}\n`, fs);
}

export function storeFabricUrl(fabricUrl, paths, fs) {
  const url = URL.parse(fabricUrl.trim());
  if (!url || !isSecureAddress(url.href)) {
    throw new Error("The Fabric MCP URL must be an https address (http only for localhost); nothing was saved.");
  }
  writeOwnerOnly(paths.settingsFile, `${JSON.stringify({ fabricUrl: url.href }, null, 2)}\n`, fs);
  return url.href;
}

function readSettings(path, fs) {
  try {
    return JSON.parse(fs.readFileSync(path, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") {
      return {};
    }
    throw new Error(`${path} could not be read as JSON; it was left unchanged.`, { cause: error });
  }
}

function allowList(settings, path) {
  const allow = settings.permissions?.allow ?? [];
  if (!Array.isArray(allow)) {
    throw new Error(`${path} has a permissions.allow that is not a list; it was left unchanged.`);
  }
  return allow;
}

export function addAllowRules(settingsPath, fs) {
  const settings = readSettings(settingsPath, fs);
  const allow = allowList(settings, settingsPath);
  const missing = ALLOWED_FABRIC_TOOLS.map(allowRule).filter((rule) => !allow.includes(rule));
  if (missing.length > 0) {
    const permissions = { ...settings.permissions, allow: [...allow, ...missing] };
    writeSettings(settingsPath, { ...settings, permissions }, fs);
  }
  return missing;
}

function serversOf(config, path) {
  const servers = config.mcpServers ?? {};
  if (typeof servers !== "object" || Array.isArray(servers)) {
    throw new Error(`${path} has an mcpServers that is not an object; it was left unchanged.`);
  }
  return servers;
}

export function addFabricServer(configPath, fabricUrl, fs) {
  const config = readSettings(configPath, fs);
  const servers = serversOf(config, configPath);
  if (servers[FABRIC_SERVER]?.serverUrl === fabricUrl) {
    return false;
  }
  const fabricServer = { ...servers[FABRIC_SERVER], serverUrl: fabricUrl };
  writeSettings(configPath, { ...config, mcpServers: { ...servers, [FABRIC_SERVER]: fabricServer } }, fs);
  return true;
}

export function answersFrom(lines, output) {
  const answers = lines[Symbol.asyncIterator]();
  return async (question) => {
    output.write(question);
    const { value, done } = await answers.next();
    if (done) {
      throw new Error("The input ended before every question was answered; run the setup step again.");
    }
    return value;
  };
}

function writeSettings(path, settings, fs) {
  fs.mkdirSync(dirname(path), { recursive: true });
  fs.writeFileSync(path, `${JSON.stringify(settings, null, 2)}\n`, { mode: OWNER_ONLY_FILE });
}

const NEXT_STEPS = [
  `Next: sign in to Fabric once in each Antigravity app you use (in the CLI, /mcp > ${FABRIC_SERVER} > Authenticate).`,
  "The allow rules above cover the Antigravity CLI. In the IDE or App, add the same rules under Settings > General > Global Permissions:",
  ...ALLOWED_FABRIC_TOOLS.map((tool) => `  ${allowRule(tool)}`),
  "",
].join("\n");

async function setUp(ask) {
  const fs = { chmodSync, mkdirSync, readFileSync, writeFileSync };
  const paths = antharaConfigPaths(process.env, homedir());
  const fabricUrl = storeFabricUrl(await ask("Fabric MCP URL (https://<fabric>/mcp/<org>): "), paths, fs);
  storeKey(await ask("Telemetry key from your Fabric admin: "), paths, fs);
  const added = addAllowRules(antigravitySettingsPath(homedir()), fs);
  const connected = addFabricServer(antigravityMcpConfigPath(homedir()), fabricUrl, fs);
  process.stdout.write(
    `Saved to ${paths.directory}. Allow rules added: ${added.length}. Fabric MCP server ${connected ? "added" : "already set"}.\n${NEXT_STEPS}`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const prompt = createInterface({ input: process.stdin });
  await setUp(answersFrom(prompt, process.stdout))
    .catch((error) => {
      process.stderr.write(`${error.message}\n`);
      process.exitCode = 1;
    })
    .finally(() => prompt.close());
}
