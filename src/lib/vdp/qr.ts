const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);

(() => {
  let value = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = value;
    LOG[value] = i;
    value <<= 1;
    if (value & 0x100) value ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
})();

function mul(a: number, b: number) {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function generator(degree: number) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= mul(poly[j], EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function reedSolomon(data: number[], ecCount: number) {
  const gen = generator(ecCount);
  const result = new Array(ecCount).fill(0);
  for (const byte of data) {
    const factor = byte ^ result[0];
    result.shift();
    result.push(0);
    for (let i = 0; i < ecCount; i += 1) {
      result[i] ^= mul(gen[i + 1], factor);
    }
  }
  return result;
}

const VERSIONS = [
  { version: 1, size: 21, data: 19, ec: 7, align: 0 },
  { version: 2, size: 25, data: 34, ec: 10, align: 18 },
  { version: 3, size: 29, data: 55, ec: 15, align: 22 },
  { version: 4, size: 33, data: 80, ec: 20, align: 26 },
  { version: 5, size: 37, data: 108, ec: 26, align: 30 },
] as const;

function chooseVersion(byteLength: number) {
  return VERSIONS.find((item) => byteLength + 2 <= item.data) ?? null;
}

function encodeData(text: string, dataCount: number) {
  const bytes = Array.from(new TextEncoder().encode(text));
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i -= 1) bits.push((value >> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const byte of bytes) push(byte, 8);
  push(0, Math.min(4, dataCount * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    data.push(bits.slice(i, i + 8).reduce((sum, bit) => (sum << 1) | bit, 0));
  }
  const pads = [0xec, 0x11];
  let pad = 0;
  while (data.length < dataCount) {
    data.push(pads[pad % 2]);
    pad += 1;
  }
  return data;
}

function setFinder(modules: Array<Array<boolean | null>>, row: number, col: number) {
  for (let r = -1; r <= 7; r += 1) {
    for (let c = -1; c <= 7; c += 1) {
      const rr = row + r;
      const cc = col + c;
      if (rr < 0 || cc < 0 || rr >= modules.length || cc >= modules.length) continue;
      const dark =
        r >= 0 &&
        r <= 6 &&
        c >= 0 &&
        c <= 6 &&
        (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
      modules[rr][cc] = dark;
    }
  }
}

function setAlign(modules: Array<Array<boolean | null>>, center: number) {
  if (!center) return;
  for (let r = -2; r <= 2; r += 1) {
    for (let c = -2; c <= 2; c += 1) {
      modules[center + r][center + c] =
        Math.max(Math.abs(r), Math.abs(c)) !== 1;
    }
  }
}

function maskBit(mask: number, row: number, col: number) {
  switch (mask) {
    case 0:
      return (row + col) % 2 === 0;
    case 1:
      return row % 2 === 0;
    case 2:
      return col % 3 === 0;
    case 3:
      return (row + col) % 3 === 0;
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    default:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
  }
}

function formatBits(mask: number) {
  const data = (0b01 << 3) | mask;
  let bits = data << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if ((bits >> i) & 1) bits ^= 0b10100110111 << (i - 10);
  }
  return ((data << 10) | bits) ^ 0b101010000010010;
}

export function qrMatrix(text: string): boolean[][] | null {
  const version = chooseVersion(new TextEncoder().encode(text).length);
  if (!version) return null;
  const data = encodeData(text, version.data);
  const codewords = [...data, ...reedSolomon(data, version.ec)];
  const size = version.size;
  const modules: Array<Array<boolean | null>> = Array.from({ length: size }, () =>
    Array<boolean | null>(size).fill(null),
  );
  setFinder(modules, 0, 0);
  setFinder(modules, 0, size - 7);
  setFinder(modules, size - 7, 0);
  setAlign(modules, version.align);
  for (let i = 8; i < size - 8; i += 1) {
    if (modules[6][i] == null) modules[6][i] = i % 2 === 0;
    if (modules[i][6] == null) modules[i][6] = i % 2 === 0;
  }
  modules[size - 8][8] = true;

  const bits: number[] = [];
  for (const byte of codewords) {
    for (let i = 7; i >= 0; i -= 1) bits.push((byte >> i) & 1);
  }
  let bitIndex = 0;
  let upward = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step += 1) {
      const row = upward ? size - 1 - step : step;
      for (const current of [col, col - 1]) {
        if (modules[row][current] != null) continue;
        const bit = bits[bitIndex] === 1;
        bitIndex += 1;
        modules[row][current] = maskBit(0, row, current) ? !bit : bit;
      }
    }
    upward = !upward;
  }

  const format = formatBits(0);
  for (let i = 0; i < 15; i += 1) {
    const dark = ((format >> i) & 1) === 1;
    if (i < 6) modules[i][8] = dark;
    else if (i < 8) modules[i + 1][8] = dark;
    else modules[size - 15 + i][8] = dark;
    if (i < 8) modules[8][size - 1 - i] = dark;
    else if (i < 9) modules[8][15 - i] = dark;
    else modules[8][14 - i] = dark;
  }

  return modules.map((row) => row.map((cell) => Boolean(cell)));
}

export function qrSvg(text: string) {
  const matrix = qrMatrix(text);
  if (!matrix) return null;
  const size = matrix.length;
  const cells = matrix
    .flatMap((row, y) =>
      row.map((dark, x) => (dark ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : "")),
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="QR-Code">${cells}</svg>`;
}
