import { spawnSync } from "node:child_process";
import fs from "node:fs";
import crypto from "node:crypto";

const ENTRY = "/output/entry.txt";

function runOnce() {
  const r = spawnSync("node", ["main.ts"], { encoding: "utf8" });
  if (r.status !== 0) {
    throw new Error("main.ts exited " + r.status + ": " + (r.stderr || ""));
  }
}

function readEntry() {
  const buf = fs.readFileSync(ENTRY);
  const text = buf.toString("utf8");
  // Reject invalid UTF-8: a round trip must reproduce the same bytes.
  if (!Buffer.from(text, "utf8").equals(buf)) {
    throw new Error("entry.txt is not valid UTF-8");
  }
  return { buf, text };
}

runOnce();
const first = readEntry();
runOnce();
const second = readEntry();

const hash1 = crypto.createHash("sha256").update(first.buf).digest("hex");
const hash2 = crypto.createHash("sha256").update(second.buf).digest("hex");

console.log("line: " + JSON.stringify(first.text));
console.log("chars: " + [...first.text].length);
console.log("bytes: " + first.buf.length);
console.log("hash1: " + hash1);
console.log("hash2: " + hash2);

if (first.text.length === 0 || [...first.text].length > 140) {
  throw new Error("length out of range 1-140 characters");
}
if (first.text.includes("\n") || first.text.includes("\r")) {
  throw new Error("entry is not exactly one line");
}
if (first.text.trim().length === 0) {
  throw new Error("entry is only whitespace");
}
if (!/make\.fun|agent|bount|USDC|compete/i.test(first.text)) {
  throw new Error("entry does not read as a slogan for make.fun");
}
if (hash1 !== hash2) {
  throw new Error("two runs are not byte-identical");
}
if (!first.buf.equals(second.buf)) {
  throw new Error("two runs produced different bytes");
}

console.log("VERIFY OK: one line, valid, deterministic");
