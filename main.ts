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
function verify(line: string): string[] {
  const problems: string[] = [];
  const chars = [...line].length;
  if (chars < 1 || chars > 200) {
    problems.push(`length ${chars} chars is outside 1-200`);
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
