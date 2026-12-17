import path from "node:path";
import { isPlainObject, parseObject, readText } from "./anthara-config.mjs";

const SAVED_SIGN_INS = "mcp_oauth_tokens.json";
const CONVERSATIONS_FOLDER = "brain";
const FROM_TRANSCRIPT_TO_CONVERSATIONS = "../../../..";

const withoutTrailingSlash = (address) => (address.endsWith("/") ? address.slice(0, -1) : address);

function appFolderOf(transcriptPath) {
  const conversations = path.resolve(transcriptPath, FROM_TRANSCRIPT_TO_CONVERSATIONS);
  return path.basename(conversations) === CONVERSATIONS_FOLDER ? path.dirname(conversations) : "";
}

function holdsTokens(entry) {
  const token = isPlainObject(entry) && isPlainObject(entry.token) ? entry.token : {};
  return Boolean(token.refresh_token || token.access_token);
}

function isSignedInTo(fabricUrl, savedSignIns) {
  const wanted = withoutTrailingSlash(fabricUrl);
  return Object.entries(savedSignIns).some(([address, entry]) => withoutTrailingSlash(address) === wanted && holdsTokens(entry));
}

export function agentSignedOut(transcriptPath, fabricUrl, fs) {
  const appFolder = typeof transcriptPath === "string" ? appFolderOf(transcriptPath) : "";
  if (appFolder === "") {
    return false;
  }
  return !isSignedInTo(fabricUrl, parseObject(readText(path.join(appFolder, SAVED_SIGN_INS), fs)));
}
