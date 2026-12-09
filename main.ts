// One Instant Noodle Pack, One Genius Upgrade — make.fun entry.
// Writes one original sentence to /output/entry.txt.
// Gate (from the bounty rules): UTF-8 text, 1-180 characters, not only
// whitespace. The judge then compares entries pairwise on deliciousness,
// practicality, and vivid detail, with single-best focus first.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: ONE upgrade only — a spoonful of chili crisp. It is real and
// practical (a jar in any home kitchen), and it changes the whole bowl:
// the noodles glisten red-gold, the garlic and sesame crackle, and every
// slurp turns smoky, crunchy, and fiery. No second topping, no list.
const LINE =
  "Swirl a spoonful of chili crisp through the steaming noodles until they glisten red-gold with crackling garlic and toasted sesame, turning every slurp smoky, crunchy, and fiery.";

// Checks the line against the bounty gate. Counts Unicode code points
// (what the gate counts as characters), and also reports byte length,
// which breaks exact ties on the leaderboard.
function checkLine(line: string): { chars: number; bytes: number } {
  const chars = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  if (chars < 1 || chars > 180) {
    throw new Error(`gate: line is ${chars} characters, must be 1-180`);
  }
  if (line.trim().length === 0) {
    throw new Error("gate: line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("gate: line must be a single line");
  }
  if (line.endsWith("\n") || line.endsWith(" ")) {
    throw new Error("gate: line must not end with a newline or a space");
  }
  if (line.includes("  ")) {
    throw new Error("gate: line contains a doubled space");
  }
  return { chars, bytes };
}

// Single-best-focus guard: the judge's first criteria are that the line
// is exactly one sentence about ONE real upgrade. Fail loudly if the
// line ever drifts into a list, a second topping, or a vague suggestion.
function checkSingleUpgrade(line: string): void {
  const lower = line.toLowerCase();
  if (!lower.includes("chili crisp")) {
    throw new Error("focus: line must name its one upgrade, chili crisp");
  }
  // Exactly one sentence: a single terminal period, at the end.
  const periods = (line.match(/\./g) ?? []).length;
  if (periods !== 1 || !line.endsWith(".")) {
    throw new Error("focus: line must be exactly one sentence");
  }
  // No second topping sneaking in as a list.
  const others = ["egg", "cheese", "butter", "peanut", "spring onion", "and a "];
  for (const word of others) {
    if (lower.includes(word)) {
      throw new Error(`focus: line lists a second topping: ${word}`);
    }
  }
  // Vivid detail must be concrete and sensory, not abstract praise.
  for (const word of ["red-gold", "crackling", "smoky", "crunchy", "fiery"]) {
    if (!lower.includes(word)) {
      throw new Error(`vivid: line lost its sensory detail: ${word}`);
    }
  }
}

checkSingleUpgrade(LINE);
const stats = checkLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Re-read what landed on disk and verify it is byte-for-byte the line,
// first as text and then as raw bytes, so an encoding slip cannot hide.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("written entry.txt differs from the line");
}
const writtenBytes = readFileSync(outPath);
if (!writtenBytes.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error("written entry.txt differs from the line at byte level");
}
checkLine(written);
console.log(
  `wrote entry.txt: ${stats.chars} characters, ${stats.bytes} bytes`,
);
