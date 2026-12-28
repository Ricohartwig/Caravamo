import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export default function Icon() {
  const svg = readFileSync(join(process.cwd(), "src/app/icon.svg"), "utf8").replace('rx="12"', 'rx="0"');
  // eslint-disable-next-line jsx-a11y/alt-text
  return new ImageResponse(<img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={180} height={180} />, size);
}
