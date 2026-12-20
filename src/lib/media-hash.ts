import sharp from "sharp";

function bitsToHex(bits: string): string {
  let hex = "";
  for (let index = 0; index < bits.length; index += 4) {
    hex += Number.parseInt(bits.slice(index, index + 4), 2).toString(16);
  }
  return hex.padStart(16, "0");
}

export async function computeDHash(image: Buffer): Promise<string> {
  const { data, info } = await sharp(image)
    .rotate()
    .greyscale()
    .resize(9, 8, { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (info.width !== 9 || info.height !== 8 || data.length < 72) {
    throw new Error("dHash-Thumb konnte nicht erzeugt werden.");
  }

  let bits = "";
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      const left = data[y * 9 + x] ?? 0;
      const right = data[y * 9 + x + 1] ?? 0;
      bits += left > right ? "1" : "0";
    }
  }

  return bitsToHex(bits);
}

export function hammingDistance(hashA: string, hashB: string): number {
  if (hashA.length !== hashB.length) {
    throw new Error("Hash-Längen müssen übereinstimmen.");
  }

  let distance = 0;
  for (let index = 0; index < hashA.length; index += 1) {
    const xor =
      Number.parseInt(hashA[index] ?? "0", 16) ^
      Number.parseInt(hashB[index] ?? "0", 16);
    distance += xor.toString(2).replace(/0/g, "").length;
  }
  return distance;
}
