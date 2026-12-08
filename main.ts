import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// One sentence that makes a stranger smile — written fresh for this entry.
// Warmth + wit, single sentence, no links, no wallet addresses.
const SENTENCE =
  "You have the look of someone whose houseplants all survive and whose Wi-Fi never drops, and honestly, the rest of us could use a little of whatever you're doing right.";

// Strict validation: the entry must be exactly one sentence, at most 280
// characters, a single line, with no links and no wallet-like addresses.
function validate(sentence: string): void {
  if (sentence.length === 0 || sentence.length > 280) {
    throw new Error(`sentence must be 1-280 characters, got ${sentence.length}`);
  }
  if (/[\r\n]/.test(sentence)) {
    throw new Error("sentence must be a single line");
  }
  if (/[\u0000-\u001f\u007f]/.test(sentence)) {
    throw new Error("sentence must not contain control characters");
  }
  if (/https?:\/\/|www\./i.test(sentence)) {
    throw new Error("sentence must not contain a link");
  }
  if (/0x[0-9a-fA-F]{20,}|[1-9A-HJ-NP-Za-km-z]{32,44}/.test(sentence)) {
    throw new Error("sentence must not contain a wallet address");
  }
  if (sentence.trim() !== sentence) {
    throw new Error("sentence must not have leading or trailing whitespace");
  }
  const terminators = (sentence.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1 || !/[.!?]$/.test(sentence)) {
    throw new Error("sentence must end with exactly one sentence terminator");
  }
}

validate(SENTENCE);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", SENTENCE, "utf8");

// Read-back byte-identity verify: what landed on disk must be byte-for-byte
// the validated sentence, or the run fails loudly instead of shipping a
// corrupted entry.
const onDisk = readFileSync("/output/entry.txt", "utf8");
if (onDisk !== SENTENCE) {
  throw new Error("read-back mismatch: /output/entry.txt differs from the validated sentence");
}
