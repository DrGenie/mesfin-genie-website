/* TAYA V20 - QR code generator.

   WHY THIS IS HAND WRITTEN
   ------------------------
   A QR code on a school poster has to work offline, from a printed page, with
   no CDN and no network at print time. Pulling in a library would break the
   no-dependency rule that lets this tool run from a USB stick.

   So this is a minimal encoder: byte mode, error correction level M, versions
   1 to 10, which covers URLs up to 213 characters. Level M tolerates roughly
   15 per cent damage, which matters on a poster that will be photocopied,
   pinned up and rained on.

   Every code this produces is verified by decoding it back with an independent
   decoder in the test suite. An unverifiable QR generator would be worse than
   no QR at all, because a broken code on a poster fails silently. */

window.TAYAQR = (function () {
  'use strict';

  /* ---------------- GF(256) arithmetic, primitive polynomial 0x11D ---------------- */
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function () {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11D;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  /* Generator polynomial for n error correction codewords. */
  function rsGenerator(n) {
    let poly = [1];
    for (let i = 0; i < n; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGenerator(ecCount);
    const res = new Array(ecCount).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      res.shift();
      res.push(0);
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j++) res[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return res;
  }

  /* ---------------- version tables, error correction level M ---------------- */
  // ec: error correction codewords per block
  // g1/g2: [block count, data codewords per block]
  const VERSIONS = [
    null,
    { ec: 10, g1: [1, 16] },
    { ec: 16, g1: [1, 28] },
    { ec: 26, g1: [1, 44] },
    { ec: 18, g1: [2, 32] },
    { ec: 24, g1: [2, 43] },
    { ec: 16, g1: [4, 27] },
    { ec: 18, g1: [4, 31] },
    { ec: 22, g1: [2, 38], g2: [2, 39] },
    { ec: 22, g1: [3, 36], g2: [2, 37] },
    { ec: 26, g1: [4, 43], g2: [1, 44] }
  ];

  const ALIGN = [
    null, [], [6, 18], [6, 22], [6, 26], [6, 30],
    [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]
  ];

  function dataCapacity(v) {
    const t = VERSIONS[v];
    let n = t.g1[0] * t.g1[1];
    if (t.g2) n += t.g2[0] * t.g2[1];
    return n;
  }

  function pickVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const countBits = v <= 9 ? 8 : 16;
      const needed = Math.ceil((4 + countBits + byteLen * 8) / 8);
      if (needed <= dataCapacity(v)) return v;
    }
    return -1;
  }

  /* ---------------- bit stream ---------------- */
  function BitBuffer() { this.bits = []; }
  BitBuffer.prototype.put = function (value, length) {
    for (let i = length - 1; i >= 0; i--) this.bits.push((value >>> i) & 1);
  };
  BitBuffer.prototype.bytes = function () {
    const out = [];
    for (let i = 0; i < this.bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | (this.bits[i + j] || 0);
      out.push(b);
    }
    return out;
  };

  function utf8Bytes(str) {
    const out = [];
    const encoded = unescape(encodeURIComponent(str));
    for (let i = 0; i < encoded.length; i++) out.push(encoded.charCodeAt(i) & 0xff);
    return out;
  }

  function buildCodewords(text, version) {
    const data = utf8Bytes(text);
    const countBits = version <= 9 ? 8 : 16;
    const cap = dataCapacity(version);

    const bb = new BitBuffer();
    bb.put(4, 4);                       // byte mode
    bb.put(data.length, countBits);
    data.forEach(b => bb.put(b, 8));

    // Terminator, up to four zero bits.
    const capBits = cap * 8;
    for (let i = 0; i < 4 && bb.bits.length < capBits; i++) bb.bits.push(0);
    while (bb.bits.length % 8 !== 0) bb.bits.push(0);

    const words = bb.bytes();
    const pads = [0xEC, 0x11];
    let p = 0;
    while (words.length < cap) words.push(pads[p++ % 2]);

    // Split into blocks, compute error correction, then interleave.
    const t = VERSIONS[version];
    const groups = [t.g1].concat(t.g2 ? [t.g2] : []);
    const dataBlocks = [], ecBlocks = [];
    let offset = 0;
    groups.forEach(g => {
      for (let i = 0; i < g[0]; i++) {
        const block = words.slice(offset, offset + g[1]);
        offset += g[1];
        dataBlocks.push(block);
        ecBlocks.push(rsEncode(block, t.ec));
      }
    });

    const result = [];
    const maxData = Math.max.apply(null, dataBlocks.map(b => b.length));
    for (let i = 0; i < maxData; i++) {
      dataBlocks.forEach(b => { if (i < b.length) result.push(b[i]); });
    }
    for (let i = 0; i < t.ec; i++) {
      ecBlocks.forEach(b => result.push(b[i]));
    }
    return result;
  }

  /* ---------------- BCH codes for format and version information ---------------- */
  function bchFormat(data) {          // 5 data bits, generator 0x537
    let d = data << 10;
    for (let i = 4; i >= 0; i--) {
      if (d & (1 << (i + 10))) d ^= 0x537 << i;
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function bchVersion(version) {      // 6 data bits, generator 0x1F25
    let d = version << 12;
    for (let i = 5; i >= 0; i--) {
      if (d & (1 << (i + 12))) d ^= 0x1F25 << i;
    }
    return (version << 12) | d;
  }

  /* ---------------- matrix construction ---------------- */
  function buildMatrix(version, codewords, mask) {
    const size = version * 4 + 17;
    const m = [], reserved = [];
    for (let i = 0; i < size; i++) {
      m.push(new Array(size).fill(0));
      reserved.push(new Array(size).fill(false));
    }

    function finder(r, c) {
      for (let i = -1; i <= 7; i++) {
        for (let j = -1; j <= 7; j++) {
          const rr = r + i, cc = c + j;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const on = (i >= 0 && i <= 6 && (j === 0 || j === 6)) ||
                     (j >= 0 && j <= 6 && (i === 0 || i === 6)) ||
                     (i >= 2 && i <= 4 && j >= 2 && j <= 4);
          m[rr][cc] = on ? 1 : 0;
          reserved[rr][cc] = true;
        }
      }
    }
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const bit = i % 2 === 0 ? 1 : 0;
      m[6][i] = bit; reserved[6][i] = true;
      m[i][6] = bit; reserved[i][6] = true;
    }

    // Alignment patterns
    const centres = ALIGN[version];
    const last = centres[centres.length - 1];
    centres.forEach(r => centres.forEach(c => {
      // Only the three combinations that collide with a finder are skipped.
      // Alignment patterns are allowed to sit on the timing rows, and the
      // earlier "is it reserved" test wrongly dropped those from version 7 on.
      const collides = (r === 6 && c === 6) || (r === 6 && c === last) || (r === last && c === 6);
      if (collides) return;
      for (let i = -2; i <= 2; i++) {
        for (let j = -2; j <= 2; j++) {
          const on = Math.max(Math.abs(i), Math.abs(j)) !== 1;
          m[r + i][c + j] = on ? 1 : 0;
          reserved[r + i][c + j] = true;
        }
      }
    }));

    // Dark module
    m[size - 8][8] = 1; reserved[size - 8][8] = true;

    // Reserve format information areas
    for (let i = 0; i < 9; i++) {
      if (!reserved[8][i]) { reserved[8][i] = true; m[8][i] = 0; }
      if (!reserved[i][8]) { reserved[i][8] = true; m[i][8] = 0; }
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][size - 1 - i] = true;
      reserved[size - 1 - i][8] = true;
    }

    // Reserve version information for version 7 and above
    if (version >= 7) {
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 3; j++) {
          reserved[size - 11 + j][i] = true;
          reserved[i][size - 11 + j] = true;
        }
      }
    }

    // Place data in the zigzag, skipping the vertical timing column
    let bitIndex = 0;
    const totalBits = codewords.length * 8;
    function nextBit() {
      if (bitIndex >= totalBits) return 0;
      const b = (codewords[bitIndex >> 3] >>> (7 - (bitIndex & 7))) & 1;
      bitIndex++;
      return b;
    }

    let upward = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let n = 0; n < size; n++) {
        const row = upward ? size - 1 - n : n;
        for (let k = 0; k < 2; k++) {
          const c = col - k;
          if (reserved[row][c]) continue;
          let bit = nextBit();
          if (maskFn(mask, row, c)) bit ^= 1;
          m[row][c] = bit;
        }
      }
      upward = !upward;
    }

    // Format information, error correction level M is 0b00.
    // The 15 bits are placed most significant bit first, in the order below.
    // Getting this backwards produces a code that looks right and scans as
    // nothing at all, so the positions are written out explicitly.
    const fmt = bchFormat((0 << 3) | mask);
    const copy1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    const copy2 = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8],
      [size - 5, 8], [size - 6, 8], [size - 7, 8],
      [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5],
      [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
    ];
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >>> (14 - i)) & 1;
      m[copy1[i][0]][copy1[i][1]] = bit;
      m[copy2[i][0]][copy2[i][1]] = bit;
    }

    if (version >= 7) {
      const vi = bchVersion(version);
      for (let i = 0; i < 18; i++) {
        const bit = (vi >>> i) & 1;
        const r = Math.floor(i / 3), c = i % 3;
        m[size - 11 + c][r] = bit;
        m[r][size - 11 + c] = bit;
      }
    }

    return m;
  }

  function maskFn(mask, i, j) {
    switch (mask) {
      case 0: return (i + j) % 2 === 0;
      case 1: return i % 2 === 0;
      case 2: return j % 3 === 0;
      case 3: return (i + j) % 3 === 0;
      case 4: return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
      case 5: return ((i * j) % 2) + ((i * j) % 3) === 0;
      case 6: return (((i * j) % 2) + ((i * j) % 3)) % 2 === 0;
      case 7: return (((i + j) % 2) + ((i * j) % 3)) % 2 === 0;
    }
    return false;
  }

  /* ---------------- mask penalty, so the chosen mask scans reliably ---------------- */
  function penalty(m) {
    const n = m.length;
    let score = 0;

    // Rule 1: runs of five or more identical modules
    for (let i = 0; i < n; i++) {
      for (const horizontal of [true, false]) {
        let run = 1;
        for (let j = 1; j < n; j++) {
          const a = horizontal ? m[i][j] : m[j][i];
          const b = horizontal ? m[i][j - 1] : m[j - 1][i];
          if (a === b) { run++; }
          else { if (run >= 5) score += run - 2; run = 1; }
        }
        if (run >= 5) score += run - 2;
      }
    }

    // Rule 2: two by two blocks of the same colour
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1; j++) {
        const v = m[i][j];
        if (v === m[i][j + 1] && v === m[i + 1][j] && v === m[i + 1][j + 1]) score += 3;
      }
    }

    // Rule 3: finder-like patterns
    const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    function matches(get, start) {
      let ok1 = true, ok2 = true;
      for (let k = 0; k < 11; k++) {
        const v = get(start + k);
        if (v !== p1[k]) ok1 = false;
        if (v !== p2[k]) ok2 = false;
      }
      return ok1 || ok2;
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= n - 11; j++) {
        if (matches(k => m[i][k], j)) score += 40;
        if (matches(k => m[k][i], j)) score += 40;
      }
    }

    // Rule 4: proportion of dark modules
    let dark = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) dark += m[i][j];
    const pct = (dark * 100) / (n * n);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;

    return score;
  }

  /* ---------------- public interface ---------------- */
  function encode(text) {
    if (!text) throw new Error('Nothing to encode.');
    const len = utf8Bytes(text).length;
    const version = pickVersion(len);
    if (version < 0) throw new Error('Too long for this encoder. Use a shorter link.');

    const codewords = buildCodewords(text, version);
    let best = null, bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const m = buildMatrix(version, codewords, mask);
      const s = penalty(m);
      if (s < bestScore) { bestScore = s; best = m; }
    }
    return { modules: best, size: best.length, version: version };
  }

  /* Renders as SVG, so it prints crisply at any size and needs no canvas. */
  function svg(text, opts) {
    const o = opts || {};
    const quiet = o.quiet === undefined ? 4 : o.quiet;
    const px = o.scale || 4;
    const qr = encode(text);
    const total = (qr.size + quiet * 2) * px;

    let path = '';
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          path += 'M' + ((c + quiet) * px) + ' ' + ((r + quiet) * px) +
                  'h' + px + 'v' + px + 'h-' + px + 'z';
        }
      }
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + total + '" height="' + total +
      '" viewBox="0 0 ' + total + ' ' + total + '" role="img" aria-label="' +
      (o.label || 'QR code') + '">' +
      '<rect width="' + total + '" height="' + total + '" fill="#ffffff"/>' +
      '<path d="' + path + '" fill="#000000"/></svg>';
  }

  // buildMatrix and buildCodewords are exported so the test suite can compare
  // against a reference implementation at a fixed mask.
  return { encode: encode, svg: svg, pickVersion: pickVersion, dataCapacity: dataCapacity,
           buildMatrix: buildMatrix, buildCodewords: buildCodewords, penalty: penalty };
})();
