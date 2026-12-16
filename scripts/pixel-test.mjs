// Pixel self-test: every mutation in every MutationPool must change
// pixels inside its hotspot (and mostly only there), and the seeded
// draw must pick 7 distinct mutations that vary with the seed.
//
// Dev-only:  npm install @napi-rs/canvas  &&  node scripts/pixel-test.mjs
import { createCanvas } from "@napi-rs/canvas";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(repo, "game", "index.html"), "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
const painters = script.slice(0, script.lastIndexOf("/* ===", script.indexOf("Game state & interaction")));
const { SceneGraph, MutationPool, SeededRNG } =
  new Function(painters + "\nreturn { SceneGraph, MutationPool, SeededRNG };")();

function render(level, activeIds) {
  const c = createCanvas(800, 600);
  SceneGraph[level].paint(c.getContext("2d"), new Set(activeIds));
  return c.getContext("2d").getImageData(0, 0, 800, 600).data;
}

let failures = 0;
SceneGraph.forEach((scene, li) => {
  const base = render(li, []);
  console.log(`\n${scene.name} — pool of ${scene.mutations.length}`);
  for (const m of scene.mutations) {
    const twin = render(li, [m.id]);
    let inside = 0, outside = 0;
    const rx = (m.rx || m.r) * 1.15, ry = (m.ry || m.r) * 1.15;
    for (let y = 0; y < 600; y++) for (let x = 0; x < 800; x++) {
      const i = (y * 800 + x) * 4;
      const d = Math.abs(base[i] - twin[i]) + Math.abs(base[i + 1] - twin[i + 1]) +
                Math.abs(base[i + 2] - twin[i + 2]);
      if (d <= 30) continue;
      const norm = ((x - m.x) / rx) ** 2 + ((y - m.y) / ry) ** 2;
      if (norm <= 1) inside++; else outside++;
    }
    const ratio = inside + outside ? outside / (inside + outside) : 1;
    const ok = inside >= 120 && ratio <= 0.35;
    if (!ok) failures++;
    console.log(`  ${ok ? "PASS" : "FAIL"} ${m.id.padEnd(14)} inside=${inside} outside=${outside} outsideRatio=${ratio.toFixed(3)}`);
  }
  // seeded draw: 7 distinct, reproducible, seed-sensitive
  const draw = seed => new SeededRNG(seed ^ ((li + 1) * 0x9e3779b9))
    .pick(scene.mutations, 7).map(d => d.id).join(",");
  const a = draw(12345), b = draw(12345), c = draw(98765);
  const distinct = new Set(a.split(",")).size === 7;
  const ok = distinct && a === b && a !== c;
  if (!ok) failures++;
  console.log(`  ${ok ? "PASS" : "FAIL"} seeded draw distinct=${distinct} reproducible=${a === b} seedSensitive=${a !== c}`);
  console.log(`       seed12345 → ${a}`);
});

console.log(failures ? `\n${failures} FAILURE(S)` : "\nALL PIXEL TESTS PASS");
process.exit(failures ? 1 : 0);
