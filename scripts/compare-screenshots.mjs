// Compares two folders of screenshots page by page.
// Usage: node scripts/compare-screenshots.mjs <dirA> <dirB> [--diff <dir>]
// Prints one line per page that differs, writes a diff image for it, and exits 1 if any page differs.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { diff: { type: "string", default: ".screenshots/diff" } },
});
const [dirA, dirB] = positionals;
if (!dirA || !dirB) {
  console.error("Usage: node scripts/compare-screenshots.mjs <dirA> <dirB> [--diff <dir>]");
  process.exit(2);
}

const pngs = async (dir) => (await readdir(dir)).filter((f) => f.endsWith(".png")).sort();
const namesA = await pngs(dirA);
const namesB = new Set(await pngs(dirB));
const differences = [];

for (const name of namesA) {
  if (!namesB.has(name)) {
    differences.push(`${name}: missing from ${dirB}`);
    continue;
  }
  namesB.delete(name);
  const a = PNG.sync.read(await readFile(path.join(dirA, name)));
  const b = PNG.sync.read(await readFile(path.join(dirB, name)));
  if (a.width !== b.width || a.height !== b.height) {
    differences.push(`${name}: size ${a.width}x${a.height} vs ${b.width}x${b.height}`);
    continue;
  }
  const diff = new PNG({ width: a.width, height: a.height });
  const pixels = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
  if (pixels > 0) {
    await mkdir(values.diff, { recursive: true });
    await writeFile(path.join(values.diff, name), PNG.sync.write(diff));
    differences.push(`${name}: ${pixels} pixels differ`);
  }
}
for (const name of namesB) differences.push(`${name}: missing from ${dirA}`);

for (const line of differences) console.log(line);
console.log(differences.length ? `${differences.length} page(s) differ` : `All ${namesA.length} pages match`);
process.exit(differences.length ? 1 : 0);
