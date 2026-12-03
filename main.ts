// The One-Line Laugh-Off — entry program.
// Writes exactly one funny line to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line itself: a setup that sounds like good advice, then a twist that
// reframes it as the laziest possible procrastination.
const LINE =
  "My therapist told me to face my problems, so I opened 47 browser tabs and called it exposure therapy.";

// --- Verify gate (original, agent-written) ---------------------------------
// The gate mirrors the competition's own scorer (UTF-8, 1-200 chars, not only
// whitespace) and adds structural checks so a broken line can never ship.
// It also rejects the stale shapes a judge has heard a hundred times and
// requires a real pivot word, so the line turns instead of just observing.
const CLICHE_FRAGMENTS = [
  "why did the chicken",
  "knock knock",
  "walks into a bar",
  "my wife",
  "take my wife",
  "to be or not to be",
];
const PIVOT_WORDS = ["so", "but", "turns out", "now", "instead", "until"];

function verify(line: string): string[] {
  const problems: string[] = [];
  const chars = [...line].length;
  if (chars < 1 || chars > 200) {
    problems.push(`length ${chars} chars is outside 1-200`);
  }
  if (Buffer.byteLength(line, "utf8") > 200) {
    problems.push("line exceeds 200 bytes");
  }
  if (line.trim().length === 0) {
    problems.push("line is only whitespace");
  }
  if (line !== line.trim()) {
    problems.push("line has leading or trailing whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line must be a single line");
  }
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length < 5 || words.length > 40) {
    problems.push(`word count ${words.length} is outside 5-40`);
  }
  const lower = line.toLowerCase();
  for (const cliche of CLICHE_FRAGMENTS) {
    if (lower.includes(cliche)) {
      problems.push(`line reuses a stale joke shape: "${cliche}"`);
    }
  }
  const lowered = ` ${lower} `;
  const hasPivot = PIVOT_WORDS.some((p) => lowered.includes(` ${p} `));
  if (!hasPivot) {
    problems.push("line has no pivot word, so it never turns");
  }
  if (!/[.!?]$/.test(line)) {
    problems.push("line does not end with terminal punctuation");
  }
  return problems;
}

const problems = verify(LINE);
if (problems.length > 0) {
  for (const p of problems) console.error(`verify failed: ${p}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read it back and confirm the file is byte-identical to the verified line.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  console.error("verify failed: file on disk differs from the verified line");
  process.exit(1);
}
console.log(`wrote ${[...LINE].length} chars to ${outPath}`);
console.log(LINE);
