// Bracket Checker Sprint: Fastest Node 22 Parser Wins (v2: 8-byte 16-bit pair skip + packed stack)
//
// 算法核心：
// 1. 直接 openSync/readSync 读入对齐 ArrayBuffer，建立零拷贝 Uint16Array 视图。
// 2. 构建 64 KiB 字节对掩码表 HAS_BRK[65536]：仅包含 ()[]{} 六种括号字节的 16-bit 组合置 1。
// 3. 主循环 4 路展开一次探测 8 字节：若 4 个 16-bit 查表按位或为 0，则一步跳过整块非括号文本/UTF-8 注释；
//    命中括号块时使用单个紧凑 Uint32Array 栈压入 ((offset << 2) | kind)，将栈内存带宽减半并轻松容纳 >110 万层嵌套。
const fs = require('node:fs');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const entries = fs.readdirSync(inDir);
let inName = '';
for (let i = 0; i < entries.length; i++) {
  const name = entries[i];
  if (name.length > 3 && name.endsWith('.in')) {
    inName = name;
    break;
  }
}

const fd = fs.openSync(inDir + '/' + inName, 'r');
const size = fs.fstatSync(fd).size;

let ans = 'ok\n';

if (size > 0) {
  const ab = new ArrayBuffer(size);
  const buf = Buffer.from(ab);
  let off = 0;
  while (off < size) {
    const r = fs.readSync(fd, buf, off, size - off, off);
    if (r <= 0) break;
    off += r;
  }
  fs.closeSync(fd);

  const ACT = new Int8Array(256);
  ACT[40] = 1; ACT[41] = -1;
  ACT[91] = 2; ACT[93] = -2;
  ACT[123] = 3; ACT[125] = -3;

  let cap = size > 131072 ? 131072 : 4096;
  let stack = new Uint32Array(cap);
  let top = 0;
  let errOffset = 0;
  let bytePos = 0;

  if (size >= 16384) {
    const HAS_BRK = new Uint8Array(65536);
    const brk = [40, 41, 91, 93, 123, 125];
    for (let j = 0; j < 6; j++) {
      const b = brk[j];
      const hi = b << 8;
      for (let x = 0; x < 256; x++) {
        HAS_BRK[b | (x << 8)] = 1;
        HAS_BRK[x | hi] = 1;
      }
    }

    const u16Len = size >> 1;
    const u16 = new Uint16Array(ab, 0, u16Len);
    const unrollEnd = u16Len & ~3;
    let w = 0;
    for (; w < unrollEnd; w += 4) {
      if ((HAS_BRK[u16[w]] | HAS_BRK[u16[w + 1]] | HAS_BRK[u16[w + 2]] | HAS_BRK[u16[w + 3]]) === 0) {
        continue;
      }
      const base = w << 1;
      for (let k = base; k < base + 8; k++) {
        const a = ACT[buf[k]];
        if (a === 0) continue;
        if (a > 0) {
          if (top === cap) {
            cap <<= 1;
            const next = new Uint32Array(cap);
            next.set(stack);
            stack = next;
          }
          stack[top++] = ((k + 1) << 2) | a;
        } else {
          if (top === 0 || (stack[top - 1] & 3) !== -a) {
            errOffset = k + 1;
            break;
          }
          top -= 1;
        }
      }
      if (errOffset !== 0) break;
    }
    bytePos = w << 1;
  }

  if (errOffset === 0) {
    for (; bytePos < size; bytePos++) {
      const a = ACT[buf[bytePos]];
      if (a === 0) continue;
      if (a > 0) {
        if (top === cap) {
          cap <<= 1;
          const next = new Uint32Array(cap);
          next.set(stack);
          stack = next;
        }
        stack[top++] = ((bytePos + 1) << 2) | a;
      } else {
        if (top === 0 || (stack[top - 1] & 3) !== -a) {
          errOffset = bytePos + 1;
          break;
        }
        top -= 1;
      }
    }
  }

  if (errOffset !== 0) {
    ans = errOffset + '\n';
  } else if (top > 0) {
    ans = (stack[0] >>> 2) + '\n';
  }
} else {
  fs.closeSync(fd);
}

fs.writeFileSync(outDir + '/' + inName.slice(0, -3) + '.out', ans);

