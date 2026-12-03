/**
 * Pure TypeScript QR Code SVG geometry generator (Zero external dependencies).
 * Supports Byte mode Version 1 to Version 6 with Error Correction Level L.
 */

export interface QRCodeGeometry {
  dim: number;
  pathD: string;
  ariaLabel: string;
}

interface EcBlockInfo {
  totalCodewords: number;
  ecPerBlock: number;
  blocks: number[];
}

interface QRMatrix {
  size: number;
  modules: (boolean | null)[][];
  reserved: boolean[][];
}

const QR_CAPACITIES_L = [0, 17, 32, 53, 78, 106, 134];

const EC_INFO: Record<number, EcBlockInfo> = {
  1: { totalCodewords: 26, ecPerBlock: 7, blocks: [19] },
  2: { totalCodewords: 44, ecPerBlock: 10, blocks: [34] },
  3: { totalCodewords: 70, ecPerBlock: 15, blocks: [55] },
  4: { totalCodewords: 100, ecPerBlock: 20, blocks: [80] },
  5: { totalCodewords: 134, ecPerBlock: 26, blocks: [108] },
  6: { totalCodewords: 172, ecPerBlock: 18, blocks: [68, 68] },
};

const ALIGN_PATTERNS: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
};

const GF_EXP = new Array<number>(512);
const GF_LOG = new Array<number>(256);

(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let j = 255; j < 512; j++) {
    GF_EXP[j] = GF_EXP[j - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(ecCount: number): number[] {
  let poly = [1];
  for (let i = 0; i < ecCount; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: number[], ecCount: number): number[] {
  const gen = rsGeneratorPoly(ecCount);
  const res = data.slice().concat(new Array<number>(ecCount).fill(0));
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function encodeUTF8(str: string): number[] {
  if (typeof TextEncoder !== 'undefined') {
    return Array.from(new TextEncoder().encode(str));
  }
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i++) {
    bytes.push(str.charCodeAt(i) & 0xff);
  }
  return bytes;
}

function pickVersion(byteLength: number): number {
  for (let v = 1; v < QR_CAPACITIES_L.length; v++) {
    if (byteLength <= QR_CAPACITIES_L[v]) return v;
  }
  return 6;
}

function buildDataCodewords(bytes: number[], version: number): number[] {
  const info = EC_INFO[version];
  const dataCapacity = info.blocks.reduce((a, b) => a + b, 0);
  const clipped = bytes.slice(0, QR_CAPACITIES_L[version]);
  const bits: number[] = [];

  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4);
  pushBits(clipped.length, 8);
  for (let i = 0; i < clipped.length; i++) {
    pushBits(clipped[i], 8);
  }

  const maxBits = dataCapacity * 8;
  const terminator = Math.min(4, maxBits - bits.length);
  pushBits(0, terminator);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let b = 0; b < bits.length; b += 8) {
    let byte = 0;
    for (let k = 0; k < 8; k++) {
      byte = (byte << 1) | bits[b + k];
    }
    codewords.push(byte);
  }

  const pads = [0xec, 0x11];
  let padIdx = 0;
  while (codewords.length < dataCapacity) {
    codewords.push(pads[padIdx % 2]);
    padIdx++;
  }
  return codewords;
}

function interleaveBlocks(codewords: number[], version: number): number[] {
  const info = EC_INFO[version];
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;

  for (let i = 0; i < info.blocks.length; i++) {
    const len = info.blocks[i];
    const block = codewords.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(block);
    ecBlocks.push(rsRemainder(block, info.ecPerBlock));
  }

  const result: number[] = [];
  const maxData = Math.max(...info.blocks);
  for (let d = 0; d < maxData; d++) {
    for (let b = 0; b < dataBlocks.length; b++) {
      if (d < dataBlocks[b].length) result.push(dataBlocks[b][d]);
    }
  }
  for (let e = 0; e < info.ecPerBlock; e++) {
    for (let eb = 0; eb < ecBlocks.length; eb++) {
      result.push(ecBlocks[eb][e]);
    }
  }
  return result;
}

function createMatrix(version: number): QRMatrix {
  const size = version * 4 + 17;
  const modules: (boolean | null)[][] = Array.from({ length: size }, () =>
    new Array<boolean | null>(size).fill(null)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  );

  const setFunc = (r: number, c: number, val: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      modules[r][c] = val;
      reserved[r][c] = true;
    }
  };

  const placeFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setFunc(rr, cc, inOuter && (isBorder || isCore));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  const aligns = ALIGN_PATTERNS[version];
  for (let ai = 0; ai < aligns.length; ai++) {
    for (let aj = 0; aj < aligns.length; aj++) {
      const ar = aligns[ai];
      const ac = aligns[aj];
      if (reserved[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const isDark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFunc(ar + dr, ac + dc, isDark);
        }
      }
    }
  }

  setFunc(4 * version + 9, 8, true);

  for (let k = 0; k < 9; k++) {
    if (k !== 6) {
      reserved[8][k] = true;
      reserved[k][8] = true;
    }
  }
  for (let m = size - 8; m < size; m++) {
    reserved[8][m] = true;
    reserved[m][8] = true;
  }

  return { size, modules, reserved };
}

function placeData(matrix: QRMatrix, stream: number[]) {
  const size = matrix.size;
  let bitIdx = 0;
  let dir = -1;

  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const row = dir === -1 ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const cc = col - dx;
        if (!matrix.reserved[row][cc]) {
          let bit = 0;
          if (bitIdx < stream.length * 8) {
            bit = (stream[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          if ((row + cc) % 2 === 0) bit ^= 1;
          matrix.modules[row][cc] = bit === 1;
        }
      }
    }
    dir *= -1;
  }
}

function writeFormatMask0(matrix: QRMatrix) {
  const formatBits = 0x77c4;
  const size = matrix.size;

  for (let i = 0; i < 6; i++) {
    const bit = ((formatBits >> (14 - i)) & 1) === 1;
    matrix.modules[8][i] = bit;
    matrix.modules[size - 1 - i][8] = bit;
  }
  matrix.modules[8][7] = ((formatBits >> 8) & 1) === 1;
  matrix.modules[size - 7][8] = ((formatBits >> 8) & 1) === 1;
  matrix.modules[8][8] = ((formatBits >> 7) & 1) === 1;
  matrix.modules[7][8] = ((formatBits >> 6) & 1) === 1;

  for (let j = 0; j < 6; j++) {
    const bit2 = ((formatBits >> (5 - j)) & 1) === 1;
    matrix.modules[5 - j][8] = bit2;
    matrix.modules[8][size - 6 + j] = bit2;
  }
  matrix.modules[8][size - 8] = ((formatBits >> 7) & 1) === 1;
  matrix.modules[8][size - 7] = ((formatBits >> 6) & 1) === 1;
}

/** Generate safe SVG path & viewBox dimensions for a scannable QR code. */
export function buildQRCodeGeometry(text: string, label?: string): QRCodeGeometry {
  const bytes = encodeUTF8(text);
  const version = pickVersion(bytes.length);
  const codewords = buildDataCodewords(bytes, version);
  const stream = interleaveBlocks(codewords, version);
  const matrix = createMatrix(version);
  placeData(matrix, stream);
  writeFormatMask0(matrix);

  const quiet = 4;
  const dim = matrix.size + quiet * 2;
  const paths: string[] = [];
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.modules[r][c]) {
        paths.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
      }
    }
  }

  return {
    dim,
    pathD: paths.join(''),
    ariaLabel: label || 'QR Code Tautan Website',
  };
}
