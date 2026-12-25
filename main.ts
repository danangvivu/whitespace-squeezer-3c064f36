// Whitespace Squeezer: one in-place byte pass in 256 KiB pieces.
// A blank is only space (32) or tab (9); a line ends only at LF (10).
// Every other byte is copied unchanged, so UTF-8 text, BOMs and Unicode
// spaces survive byte for byte. A run of blanks inside a line becomes one
// pending space, written only when a non-blank byte follows on that line;
// runs at a line start or end therefore vanish, and LFs are kept as read,
// including a final line with no LF and an empty input (empty output).
import { openSync, readSync, readdirSync, writeSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const fi = openSync(inDir + '/' + name, 'r');
const fo = openSync(outDir + '/' + name.slice(0, -3) + '.out', 'w');

// Read into offset 1 so a pending space carried over a piece boundary can
// be written at index 0 without overwriting a byte not yet read.
const b = Buffer.allocUnsafe(262145);
let pending = 0;
let content = 0;
let n;
while ((n = readSync(fi, b, 1, 262144, null)) > 0) {
  let w = 0;
  const end = n + 1;
  for (let r = 1; r < end; r++) {
    const c = b[r];
    if (c === 32 || c === 9) {
      if (content) pending = 1;
      continue;
    }
    if (c === 10) {
      pending = 0;
      content = 0;
      b[w++] = 10;
      continue;
    }
    if (pending) {
      b[w++] = 32;
      pending = 0;
    }
    b[w++] = c;
    content = 1;
  }
  if (w) writeSync(fo, b, 0, w);
}
