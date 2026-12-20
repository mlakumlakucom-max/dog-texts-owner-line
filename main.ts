import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// One text from a very brave dog: three heroic rescues, one casualty,
// and an invoice payable in dinner.
const DOG_TEXT =
  "update: i saved us from the mailman, a leaf, and my own reflection. the couch did not survive. dinner now please, hero rates.";

const MIN_CHARS = 1;
const MAX_CHARS = 160; // gate limit, newline included
const SAFE_CHARS = 155; // stay comfortably under the gate

function validate(line: string): string {
  const text = `${line}\n`;
  if (line.trim() !== line || line.length === 0) {
    throw new Error("entry must be a single non-empty line without padding");
  }
  if (/[\r\n\t]/.test(line)) throw new Error("entry must be exactly one line");
  if (/https?:\/\/|www\./i.test(line)) throw new Error("entry must not contain a link");
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    throw new Error(`entry.txt must be ${MIN_CHARS}-${MAX_CHARS} chars incl. newline; got ${text.length}`);
  }
  if (text.length > SAFE_CHARS) {
    throw new Error(`entry.txt exceeds the safe ${SAFE_CHARS}-char budget; got ${text.length}`);
  }
  return text;
}

function main(): void {
  const text = validate(DOG_TEXT);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR
    ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
    : join(process.cwd(), "out");
  mkdirSync(outDir, { recursive: true });

  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, text, "utf8");

  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== text) throw new Error("read-back mismatch: file differs from validated entry");

  console.log(readBack.trimEnd());
  console.log(`wrote ${outPath} (${readBack.length} chars incl. newline)`);
}

main();
