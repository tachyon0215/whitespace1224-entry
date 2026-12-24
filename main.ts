// Whitespace squeezer: collapse every run of spaces/tabs to one space and
// trim each line, byte for byte, in place.
//
// Only space (0x20) and tab (0x09) are blanks and only LF (0x0A) ends a
// line. Every other byte -- VT, FF, the bytes of NBSP and the other
// Unicode spaces, U+2028/U+2029, a BOM -- is ordinary text and is copied
// unchanged, so the input is handled as bytes and never decoded.
//
// One pass compacts the buffer onto itself (the answer is never longer
// than the input): a blank run after text on a line only sets `pending`,
// and the single space is written when the next ordinary byte proves the
// run was interior. Runs at a line start, before an LF, or at end of file
// therefore vanish, empty lines stay empty, and no trailing LF is added
// or dropped. An empty input writes an empty output file.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const name = readdirSync(inputDir).find((f) => f.endsWith(".in"));
const buf = readFileSync(inputDir + "/" + name);
const d = new Uint8Array(buf.buffer, buf.byteOffset, buf.length);
const n = d.length;

let w = 0;
let i = 0;
let pending = false; // a blank run after text, owed one space if interior
let lineStart = true; // no ordinary byte yet on this line

while (i < n) {
  let c = d[i];
  if (c > 32) {
    // Ordinary run: copy until a byte that could be blank or LF. Bytes
    // >= 0x80 (UTF-8) land here too, so text is never decoded.
    if (pending) { d[w++] = 32; pending = false; }
    lineStart = false;
    do {
      d[w++] = c;
      i++;
      if (i >= n) break;
      c = d[i];
    } while (c > 32);
  } else if (c === 32 || c === 9) {
    if (!lineStart) pending = true;
    do i++;
    while (i < n && (d[i] === 32 || d[i] === 9));
  } else if (c === 10) {
    pending = false;
    lineStart = true;
    d[w++] = 10;
    i++;
  } else {
    // VT, FF and other control bytes are ordinary text.
    if (pending) { d[w++] = 32; pending = false; }
    lineStart = false;
    d[w++] = c;
    i++;
  }
}

writeFileSync(outputDir + "/" + name.slice(0, -3) + ".out", buf.subarray(0, w));
