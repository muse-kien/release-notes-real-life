// Release Notes From Real Life — one brutally honest changelog line.
//
// The entry is a single fixed string. No randomness, no clock, no I/O
// beyond writing the output file, so every run produces identical bytes.
//
// Gate (from the competition rules): /output/entry.txt must be UTF-8
// text of 1 to 160 characters, not only white space.
// This line is 145 characters, inside the gate. Shorter text also wins
// exact ties on the judge's win rate, so the line stays tight on purpose.
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

export const ENTRY: string =
  "Life v34.2: Deprecated tacos after 9 PM; added 1.4s groan on sofa exit; known issue: standing up too fast still briefly boots into the BIOS menu.";

export const MAX_LENGTH: number = 160;

export function entryText(): string {
  return ENTRY;
}

export function entrySha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function main(): void {
  const text: string = entryText();
  if (text.length < 1 || text.length > MAX_LENGTH) {
    throw new Error(
      `entry must be 1-${MAX_LENGTH} characters, got ${text.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  const outDir: string = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath: string = join(outDir, "entry.txt");
  writeFileSync(outPath, text, "utf8");
  console.log(`wrote ${outPath} (${text.length} chars)`);
  console.log(`sha256: ${entrySha256(text)}`);
}

main();
