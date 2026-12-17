import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";

const BYTE_ENCODING = "latin1";
const DIFF_HEADER = "diff --git a/";
const NEW_SIDE_MARKER = " b/";
const HUNK_MARKER = "@@";
const BODY_LINE = /^[-+ \\]/;
const HASH_LENGTH = 12;
const STDIN = "-";

function filePathOf(headerLine) {
  const path = headerLine.slice(DIFF_HEADER.length);
  const end = path.indexOf(NEW_SIDE_MARKER);
  return end === -1 ? path : path.slice(0, end);
}

function startFile(state, line) {
  state.file = filePathOf(line);
  state.fileHunkCount = 0;
  state.current = null;
}

function startHunk(state) {
  state.fileHunkCount += 1;
  state.current = { file: state.file, index: state.fileHunkCount, lines: [] };
  state.hunks.push(state.current);
}

function addBodyLine(state, line) {
  state.current.lines.push(line);
}

const LINE_RULES = [
  { matches: (line) => line.startsWith(DIFF_HEADER), apply: startFile },
  {
    matches: (line, state) => line.startsWith(HUNK_MARKER) && state.file !== "",
    apply: startHunk,
  },
  {
    matches: (line, state) => state.current !== null && BODY_LINE.test(line),
    apply: addBodyLine,
  },
];

export function parseHunks(diffText) {
  const state = { file: "", fileHunkCount: 0, current: null, hunks: [] };
  for (const line of diffText.split("\n")) {
    LINE_RULES.find((rule) => rule.matches(line, state))?.apply(state, line);
  }
  return state.hunks;
}

function contentHash({ lines }) {
  const body = lines.map((line) => `${line}\n`).join("");
  return createHash("sha256")
    .update(body, BYTE_ENCODING)
    .digest("hex")
    .slice(0, HASH_LENGTH);
}

export function hashHunks(diffText) {
  return parseHunks(diffText)
    .map((hunk) => `${hunk.file}\t${hunk.index}\t${contentHash(hunk)}\n`)
    .join("");
}

function readDiff(source) {
  const target = source === STDIN ? 0 : source;
  return readFileSync(target, BYTE_ENCODING);
}

export function main(argv = process.argv.slice(2)) {
  const table = hashHunks(readDiff(argv[0] ?? STDIN));
  process.stdout.write(table, BYTE_ENCODING);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
