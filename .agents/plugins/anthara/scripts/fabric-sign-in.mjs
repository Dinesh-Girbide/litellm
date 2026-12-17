import { createHash, randomBytes } from "node:crypto";
import { dirname } from "node:path";
import process from "node:process";
import { URL, URLSearchParams } from "node:url";
import { OWNER_ONLY_DIRECTORY, OWNER_ONLY_FILE, isSecureAddress, writeOwnerOnly } from "./anthara-config.mjs";

export const HOOK_CLIENT_ID = "anthara-antigravity-hook";
export const SIGN_IN_SCOPE = "openid email profile mcp";
export const REFRESH_MARGIN_MS = 5 * 60 * 1000;
export const REFRESH_LOCK_MS = 30 * 1000;
export const SIGN_IN_RETRY_MS = 60 * 1000;
export const SIGN_IN_SWITCH = "ANTHARA_SIGN_IN";
export const SIGN_IN_OFF = "off";
const REQUEST_TIMEOUT_MS = 5000;
export const CODE_EXCHANGE_TIMEOUT_MS = 20000;
const MILLISECONDS = 1000;
const VERIFIER_BYTES = 32;
const STATE_BYTES = 16;
const RESOURCE_METADATA = /resource_metadata="([^"]+)"/;
const PROVIDER_METADATA = ".well-known/openid-configuration";
const NOT_SIGNED_IN = Object.freeze({ accessToken: "", refreshToken: "", expiresAt: 0 });

export class SignInRefused extends Error {}

const withoutTrailingSlash = (address) => (address.endsWith("/") ? address.slice(0, -1) : address);
const withTrailingSlash = (address) => (address.endsWith("/") ? address : `${address}/`);
const timeLimit = (waitMs = REQUEST_TIMEOUT_MS) => globalThis.AbortSignal.timeout(waitMs);

async function resourceMetadataAddress(fabricUrl, fetchImpl) {
  const response = await fetchImpl(fabricUrl, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: "{}",
    signal: timeLimit(),
  });
  const address = RESOURCE_METADATA.exec(response.headers.get("www-authenticate") ?? "")?.[1];
  if (!address) {
    throw new Error("Fabric did not say where to sign in.");
  }
  return address;
}

async function metadataAt(address, fetchImpl) {
  if (!isSecureAddress(address)) {
    throw new Error(`${address} is not an https address.`);
  }
  const response = await fetchImpl(address, { headers: { accept: "application/json" }, signal: timeLimit() });
  if (!response.ok) {
    throw new Error(`${address} answered ${response.status}.`);
  }
  return response.json();
}

function checkedEndpoints(endpoints, fabricUrl) {
  if (withoutTrailingSlash(String(endpoints.resource)) !== withoutTrailingSlash(fabricUrl)) {
    throw new Error("The sign-in is for a different address than this plugin's Fabric server.");
  }
  if (![endpoints.authorizationEndpoint, endpoints.tokenEndpoint].every(isSecureAddress)) {
    throw new Error("The sign-in service does not use https.");
  }
  return endpoints;
}

export async function discoverSignIn(fabricUrl, fetchImpl) {
  const resource = await metadataAt(await resourceMetadataAddress(fabricUrl, fetchImpl), fetchImpl);
  const issuer = String(resource.authorization_servers?.[0]);
  const provider = await metadataAt(new URL(PROVIDER_METADATA, withTrailingSlash(issuer)).href, fetchImpl);
  const endpoints = {
    resource: resource.resource,
    issuer: provider.issuer,
    authorizationEndpoint: provider.authorization_endpoint,
    tokenEndpoint: provider.token_endpoint,
  };
  return checkedEndpoints(endpoints, fabricUrl);
}

export function authorizationRequest(endpoints, redirectUri, random = randomBytes) {
  const verifier = random(VERIFIER_BYTES).toString("base64url");
  const state = random(STATE_BYTES).toString("base64url");
  const address = new URL(endpoints.authorizationEndpoint);
  address.search = new URLSearchParams({
    response_type: "code",
    client_id: HOOK_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: SIGN_IN_SCOPE,
    resource: endpoints.resource,
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  }).toString();
  return { address: address.href, state, verifier, redirectUri };
}

function comesFromThisRequest(answer, request, endpoints) {
  const issuer = answer.get("iss");
  return answer.get("state") === request.state && (issuer === null || issuer === endpoints.issuer);
}

export function codeIn(callbackAddress, request, endpoints) {
  const answer = new URL(callbackAddress, request.redirectUri).searchParams;
  if (!comesFromThisRequest(answer, request, endpoints)) {
    throw new Error("The sign-in answer does not belong to this sign-in.");
  }
  const code = answer.get("code");
  if (!code) {
    throw new Error(`The sign-in was not completed (${answer.get("error") ?? "no code"}).`);
  }
  return code;
}

function signInFrom(tokens, previous, now) {
  if (typeof tokens.access_token !== "string" || !Number.isFinite(tokens.expires_in)) {
    throw new Error("The sign-in service sent no usable token.");
  }
  return {
    ...previous,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token ?? previous.refreshToken,
    expiresAt: now() + tokens.expires_in * MILLISECONDS,
  };
}

async function requestTokens(grant, previous, { fetchImpl, now, waitMs, signalAfter = timeLimit }) {
  const response = await fetchImpl(previous.tokenEndpoint, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body: new URLSearchParams({ ...grant, client_id: HOOK_CLIENT_ID, resource: previous.resource }).toString(),
    signal: signalAfter(waitMs),
  });
  if (!response.ok) {
    throw new SignInRefused(`The sign-in service refused the request (${response.status}).`);
  }
  return signInFrom(await response.json(), previous, now);
}

export function redeemCode(code, request, endpoints, network) {
  const grant = { grant_type: "authorization_code", code, redirect_uri: request.redirectUri, code_verifier: request.verifier };
  const signIn = { ...NOT_SIGNED_IN, tokenEndpoint: endpoints.tokenEndpoint, resource: endpoints.resource };
  return requestTokens(grant, signIn, { ...network, waitMs: CODE_EXCHANGE_TIMEOUT_MS });
}

function renew(signIn, network) {
  return requestTokens({ grant_type: "refresh_token", refresh_token: signIn.refreshToken }, signIn, network);
}

function allSignIns(paths, fs) {
  try {
    const signIns = JSON.parse(fs.readFileSync(paths.signInFile, "utf8"));
    return signIns !== null && typeof signIns === "object" ? signIns : {};
  } catch {
    return {};
  }
}

export function readSignIn(fabricUrl, paths, fs) {
  return { ...NOT_SIGNED_IN, ...allSignIns(paths, fs)[fabricUrl] };
}

function writeSignIns(signIns, paths, fs) {
  const draft = `${paths.signInFile}.${process.pid}.tmp`;
  writeOwnerOnly(draft, `${JSON.stringify(signIns, null, 2)}\n`, fs);
  fs.renameSync(draft, paths.signInFile);
}

export function saveSignIn(fabricUrl, signIn, paths, fs) {
  writeSignIns({ ...allSignIns(paths, fs), [fabricUrl]: signIn }, paths, fs);
}

export function forgetSignIn(fabricUrl, paths, fs) {
  const { [fabricUrl]: forgotten, ...kept } = allSignIns(paths, fs);
  if (forgotten) {
    writeSignIns(kept, paths, fs);
  }
}

function claimedAt(file, fs) {
  try {
    return Number(fs.readFileSync(file, "utf8")) || 0;
  } catch {
    return 0;
  }
}

export function claim(file, heldForMs, { fs, now }) {
  if (now() - claimedAt(file, fs) < heldForMs) {
    return false;
  }
  try {
    fs.mkdirSync(dirname(file), { recursive: true, mode: OWNER_ONLY_DIRECTORY });
    fs.rmSync(file, { force: true });
    fs.writeFileSync(file, String(now()), { flag: "wx", mode: OWNER_ONLY_FILE });
    return true;
  } catch {
    return false;
  }
}

async function renewAndSave(fabricUrl, signIn, { paths, fs, fetchImpl, now }) {
  try {
    const renewed = await renew(signIn, { fetchImpl, now });
    saveSignIn(fabricUrl, renewed, paths, fs);
    return renewed;
  } catch (error) {
    if (error instanceof SignInRefused) {
      forgetSignIn(fabricUrl, paths, fs);
    }
    return signIn;
  } finally {
    fs.rmSync(paths.refreshLockFile, { force: true });
  }
}

function renewedOnce(fabricUrl, signIn, io) {
  return claim(io.paths.refreshLockFile, REFRESH_LOCK_MS, io) ? renewAndSave(fabricUrl, signIn, io) : signIn;
}

function isDueForRenewal(signIn, time) {
  return Boolean(signIn.refreshToken) && signIn.expiresAt - time <= REFRESH_MARGIN_MS;
}

export async function accessTokenFor(fabricUrl, io) {
  const signIn = readSignIn(fabricUrl, io.paths, io.fs);
  const current = isDueForRenewal(signIn, io.now()) ? await renewedOnce(fabricUrl, signIn, io) : signIn;
  return current.expiresAt > io.now() ? current.accessToken : "";
}

export function startSignIn({ paths, fs, now, environment, launch }) {
  if (environment[SIGN_IN_SWITCH] === SIGN_IN_OFF || !claim(paths.signInAttemptFile, SIGN_IN_RETRY_MS, { fs, now })) {
    return false;
  }
  launch();
  return true;
}

export function fabricSignIn(fabricUrl, io) {
  return {
    accessToken: () => accessTokenFor(fabricUrl, io),
    start: () => startSignIn(io),
  };
}
