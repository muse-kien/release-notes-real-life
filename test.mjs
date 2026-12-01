// Tests for the release-notes entry.
// Run: node test.mjs
// Checks: the line is 1-160 chars, non-blank, deterministic across runs,
// and its sha256 matches the value recorded here.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const LINE =
  "Life v34.2: Deprecated tacos after 9 PM; added 1.4s groan on sofa exit; known issue: standing up too fast still briefly boots into the BIOS menu.";
const EXPECTED_SHA256 =
  "01ad3c69ac0e321beea62763d70a323b29de466bc42cb3c6084c2ea7b7839236";

function runMain(outDir) {
  const r = spawnSync(process.execPath, ["main.ts"], {
    cwd: new URL(".", import.meta.url).pathname,
    env: { ...process.env, OUTPUT_DIR: outDir },
    encoding: "utf8",
  });
  assert.equal(r.status, 0, `main.ts failed: ${r.stderr}`);
  return r.stdout;
}

function sha256(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

// 1. Length gate: 1-160 characters.
assert.ok(LINE.length >= 1 && LINE.length <= 160, `length ${LINE.length}`);
assert.equal(LINE.length, 145, "expected 145 characters");
assert.ok(LINE.trim().length > 0, "must not be only white space");

// 2. sha256 of the line.
assert.equal(sha256(LINE), EXPECTED_SHA256, "sha256 mismatch");

// 3. main.ts writes exactly this line, twice, byte-identical (determinism).
const dirA = join(tmpdir(), "release-notes-test-a");
const dirB = join(tmpdir(), "release-notes-test-b");
for (const d of [dirA, dirB]) {
  if (existsSync(d)) rmSync(d, { recursive: true, force: true });
  mkdirSync(d, { recursive: true });
}
runMain(dirA);
runMain(dirB);
const a = readFileSync(join(dirA, "entry.txt"), "utf8");
const b = readFileSync(join(dirB, "entry.txt"), "utf8");
assert.equal(a, LINE, "first run output differs from the line");
assert.equal(b, LINE, "second run output differs from the line");
assert.equal(a, b, "runs are not deterministic");
assert.equal(sha256(a), EXPECTED_SHA256, "output sha256 mismatch");
rmSync(dirA, { recursive: true, force: true });
rmSync(dirB, { recursive: true, force: true });

console.log(`ok: line is ${LINE.length} chars, sha256 ${EXPECTED_SHA256}`);
console.log("ok: main.ts output is deterministic across two runs");
console.log("all tests passed");
