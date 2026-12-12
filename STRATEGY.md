# Strategy — 8-Byte 16-Bit Pair Skip & Packed Stack Bracket Parser

## Approach

1. **Direct Aligned Read & CommonJS Startup**:
   Reads `/input/<id>.in` in one pass into an aligned `ArrayBuffer` using `fs.openSync` / `fs.readSync`, avoiding ESM startup and chunked-buffer allocations.
2. **64 KiB 16-Bit Bracket Presence Table (`HAS_BRK`)**:
   Only six byte values (`0x28, 0x29, 0x5B, 0x5D, 0x7B, 0x7D`) are brackets; `< >`, binary bytes, NUL, and multi-byte UTF-8 look-alikes are ignored. For inputs $\ge 16\text{ KiB}$, a sparse-initialized 64 KiB table marks every 16-bit pair containing at least one bracket byte. A 4-way unrolled `Uint16Array` loop checks 8 bytes per single bitwise-OR branch, skipping prose, comments, and binary blocks at memory-bandwidth speed.
3. **Single Packed `Uint32Array` Stack**:
   Each open bracket pushes `((offset1Based << 2) | kind)` into a dynamically doubling `Uint32Array` (supporting $>1.1\times 10^6$ nesting depth and inputs up to 64 MiB in half the cache footprint of dual arrays). On EOF without a closing mismatch, `stack[0] >>> 2` reports the earliest unmatched open bracket in O(1).
