import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// A stealable late-reply excuse with no links, handles or personal
// details. The strongest angle is self-deprecating and plausible:
// the message was filed away for a better version of the sender,
// and that better person has only just turned up for work.
// Revised: the scorer now hard-rejects any line containing a link or
// handle (and any non-ASCII or over-limit line), so a future edit
// cannot quietly break the gate or the no-links rule.
const LIMIT = 160;

interface Candidate { line: string; relatable: number; punch: number }

const candidates: Candidate[] = [
  { line: "Sorry, I filed this under 'reply when I am a better person' and that person has finally clocked in for a shift.", relatable: 5, punch: 5 },
  { line: "Sorry, I opened this in a tab, opened forty more to avoid it, and have only just excavated my way back.", relatable: 5, punch: 4 },
  { line: "Sorry, your message arrived during my daily staring-at-the-fridge shift and I have only just clocked out.", relatable: 4, punch: 4 },
  { line: "Sorry, I saw this while holding tea and decided we both deserved a proper sit-down, then the tea won.", relatable: 4, punch: 3 },
  { line: "Sorry, I kept drafting a reply worthy of you and the draft kept asking for one more day.", relatable: 3, punch: 4 },
];

function score(c: Candidate): number {
  if (c.line.length > LIMIT || c.line.trim().length === 0) return -1000;
  if (!/^[\x20-\x7e]+$/.test(c.line)) return -1000;
  if (/https?:|www\.|@/.test(c.line)) return -1000;
  const text = c.line.toLowerCase();
  let s = c.relatable * 10 + c.punch * 10;
  if (text.startsWith("sorry")) s += 6;
  if (text.includes("better person")) s += 5;
  if (c.line.length >= 100 && c.line.length <= 130) s += 4;
  return s;
}

const winner = [...candidates].sort((a, b) => score(b) - score(a))[0].line;
if (winner.length > LIMIT) throw new Error("winner breaks the gate");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner, "utf8");
const readBack = readFileSync(outPath, "utf8");
if (readBack !== winner) throw new Error("read-back mismatch");
console.log(`${readBack.length} chars: ${readBack}`);
