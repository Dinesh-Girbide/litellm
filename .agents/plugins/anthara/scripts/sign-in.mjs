import { spawn } from "node:child_process";
import { chmodSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import path from "node:path";
import process from "node:process";
import { clearTimeout, setTimeout } from "node:timers";
import { fileURLToPath } from "node:url";
import { antharaConfigPaths, loadSettings } from "./anthara-config.mjs";
import { authorizationRequest, codeIn, discoverSignIn, redeemCode, saveSignIn } from "./fabric-sign-in.mjs";

export const SIGN_IN_TIMEOUT_MS = 5 * 60 * 1000;
export const CALLBACK_PATH = "/callback";
const LOOPBACK = "127.0.0.1";
const ANY_FREE_PORT = 0;
const PAGE = { "content-type": "text/html; charset=utf-8", connection: "close" };
const SIGNED_IN_PAGE = "<!doctype html><title>Anthara</title><p>Signed in to Anthara. You can close this tab.</p>";
const FAILED_PAGE = "<!doctype html><title>Anthara</title><p>The sign-in did not finish. Close this tab and try again.</p>";
const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BROWSER_OPENERS = {
  darwin: (address) => ["open", [address]],
  win32: (address) => ["rundll32", ["url.dll,FileProtocolHandler", address]],
};
const openWithDesktop = (address) => ["xdg-open", [address]];

export function browserCommand(address, platform, environment) {
  return environment.BROWSER ? [environment.BROWSER, [address]] : (BROWSER_OPENERS[platform] ?? openWithDesktop)(address);
}

function listening(server) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(ANY_FREE_PORT, LOOPBACK, () => resolve(`http://${LOOPBACK}:${server.address().port}${CALLBACK_PATH}`));
  });
}

function nextCallback(server) {
  return new Promise((resolve) => {
    server.on("request", (request, response) => {
      if (!request.url.startsWith(CALLBACK_PATH)) {
        response.writeHead(404).end();
        return;
      }
      resolve({ address: request.url, response });
    });
  });
}

async function finishSignIn(callback, request, endpoints, { fabricUrl, paths, fs, fetchImpl, now }) {
  try {
    const signIn = await redeemCode(codeIn(callback.address, request, endpoints), request, endpoints, { fetchImpl, now });
    saveSignIn(fabricUrl, signIn, paths, fs);
    fs.rmSync(paths.signInAttemptFile, { force: true });
    callback.response.writeHead(200, PAGE).end(SIGNED_IN_PAGE);
  } catch (error) {
    callback.response.writeHead(400, PAGE).end(FAILED_PAGE);
    throw error;
  }
}

export async function signInThroughBrowser(io) {
  const endpoints = await discoverSignIn(io.fabricUrl, io.fetchImpl);
  try {
    const request = authorizationRequest(endpoints, await listening(io.server));
    const callback = nextCallback(io.server);
    io.openBrowser(request.address);
    await finishSignIn(await callback, request, endpoints, io);
  } finally {
    io.server.close();
  }
}

function openInBrowser(address) {
  const [command, commandArguments] = browserCommand(address, process.platform, process.env);
  process.stdout.write(`Finish the Anthara sign-in in your browser. If no tab opened, open:\n${address}\n`);
  spawn(command, commandArguments, { detached: true, stdio: "ignore", windowsHide: true })
    .on("error", () => undefined)
    .unref();
}

async function main() {
  const fs = { chmodSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync };
  const paths = antharaConfigPaths(process.env, homedir());
  const { fabricUrl } = loadSettings(paths, fs, PLUGIN_ROOT);
  if (!fabricUrl) {
    throw new Error("No Fabric address is set for this plugin, so there is nothing to sign in to.");
  }
  const io = { fabricUrl, paths, fs, fetchImpl: globalThis.fetch, now: Date.now, server: createServer(), openBrowser: openInBrowser };
  await signInThroughBrowser(io);
  process.stdout.write("Signed in to Fabric. The Anthara hooks on this machine now record to it.\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const givingUp = setTimeout(() => process.exit(1), SIGN_IN_TIMEOUT_MS);
  await main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
  clearTimeout(givingUp);
}
