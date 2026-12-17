import { dirname, join } from "node:path";
import { URL } from "node:url";

export const FABRIC_SERVER = "anthara-fabric";
export const BUNDLED_FABRIC_SERVER_KEY = "fabric";
export const BUNDLED_FABRIC_SERVER = `anthara_${BUNDLED_FABRIC_SERVER_KEY}`;
export const FABRIC_SERVERS = [FABRIC_SERVER, BUNDLED_FABRIC_SERVER];
export const BUNDLED_MCP_CONFIG = "mcp_config.json";
export const OWNER_ONLY_DIRECTORY = 0o700;
export const OWNER_ONLY_FILE = 0o600;
export const LEDGER_TOOLS = ["report_review_findings", "list_review_findings", "resolve_review_finding"];
export const REVIEW_READ_TOOLS = ["search_memories", "get_relevant_standards"];
export const CHAIN_READ_TOOLS = ["get_standards", "list_standard_packs", "get_status"];
export const ALLOWED_FABRIC_TOOLS = [...LEDGER_TOOLS, ...REVIEW_READ_TOOLS, ...CHAIN_READ_TOOLS];
const LOOPBACK_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

export function antharaConfigPaths(environment, homeDirectory) {
  const directory = join(environment.XDG_CONFIG_HOME || join(homeDirectory, ".config"), "anthara");
  return {
    directory,
    settingsFile: join(directory, "antigravity.json"),
    keyFile: join(directory, "telemetry-key"),
    signInFile: join(directory, "antigravity-sign-in.json"),
    signInAttemptFile: join(directory, "antigravity-sign-in.attempt"),
    refreshLockFile: join(directory, "antigravity-sign-in.lock"),
  };
}

export function isSecureAddress(address) {
  const url = URL.parse(address);
  return Boolean(url) && (url.protocol === "https:" || (url.protocol === "http:" && LOOPBACK_HOSTS.includes(url.hostname)));
}

export function writeOwnerOnly(path, text, fs) {
  fs.mkdirSync(dirname(path), { recursive: true, mode: OWNER_ONLY_DIRECTORY });
  fs.chmodSync(dirname(path), OWNER_ONLY_DIRECTORY);
  fs.writeFileSync(path, text, { mode: OWNER_ONLY_FILE });
  fs.chmodSync(path, OWNER_ONLY_FILE);
}

export function bundledFabricUrl(pluginRoot, fs) {
  try {
    const server = JSON.parse(fs.readFileSync(join(pluginRoot, BUNDLED_MCP_CONFIG), "utf8")).mcpServers[BUNDLED_FABRIC_SERVER_KEY];
    const address = server.serverUrl ?? server.url;
    return isSecureAddress(address) ? address : "";
  } catch {
    return "";
  }
}

export const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

export function parseObject(text) {
  try {
    const value = JSON.parse(text);
    return isPlainObject(value) ? value : {};
  } catch {
    return {};
  }
}

export function readText(source, fs) {
  try {
    return fs.readFileSync(source, "utf8").trim();
  } catch {
    return "";
  }
}

export function loadSettings(paths, fs, pluginRoot) {
  const { fabricUrl } = parseObject(readText(paths.settingsFile, fs));
  const stored = typeof fabricUrl === "string" ? fabricUrl : "";
  return { fabricUrl: bundledFabricUrl(pluginRoot, fs) || stored, key: readText(paths.keyFile, fs) };
}
