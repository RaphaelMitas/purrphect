import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const VISIBLE_DIFFERENCE = 24;

async function pixels(image: string | Buffer) {
  const { data, info } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, size: `${info.width}x${info.height}` };
}

async function looksLike(path: string, image: Buffer) {
  const [before, after] = await Promise.all([pixels(path), pixels(image)]);
  return (
    before.size === after.size &&
    before.data.every((value, i) => Math.abs(value - (after.data[i] ?? 0)) <= VISIBLE_DIFFERENCE)
  );
}

export async function saveIfChanged(path: string, image: Buffer) {
  if (existsSync(path) && (await looksLike(path, image))) return;
  await writeFile(path, image);
  console.log(`Updated ${path}`);
}
