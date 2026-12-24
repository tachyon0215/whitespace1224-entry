# whitespace1224 selection / benchmark record

Slug: u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36 ($2, entry_fee null, deadline 2026-12-28T11:00Z)
Spec: /input/<id>.in -> /output/<id>.out; blanks = space/tab only; LF only line end; byte-exact; empty in -> empty out; 2.05s/test.
Organizer figures (test machine, net of null, 10 hidden tests / 43MB): reference regex 0.53s, plain regex 0.99s, split-words 0.93s, copy-stretches 0.40s, 64KiB pieces 0.25s, one byte pass into output Buffer 0.24s (fastest baseline).

Local bench (28MB = practice x10, interleaved min/med, slow shared CPU; includes a Buffer.from copy in the harness):
- plain byte state loop: practice ~204ms
- run-structured Uint8Array in-place (chosen): practice min ~147-156ms, clean 28MB ~111ms, blank-heavy ~88ms, long-word ~60ms
- latin1 + reference regexes: ~482ms; bad-run regex+callback: ~537ms; all-run callback: ~1118ms; split lines: ~3470ms
- SWAR/DataView 4-byte copy: long-word ~36-40ms but practice/clean/blanky 5-15% worse (gate or DataView overhead on ~7.6-byte average words) -> rejected
Whole program on practice (2.8MB, startup incl.): ours min 224ms/med 238ms vs null min 173ms/med 188ms (net ~50ms).

Chosen: run-structured in-place byte pass (no output allocation, no decode), matching/beating the organizer's fastest baseline class. Correct on all 6 public examples + hand edges (empty, blanks-only, NBSP/U+2028, VT/FF, BOM, 200k run, no final LF).
