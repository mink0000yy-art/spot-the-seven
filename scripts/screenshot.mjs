// Regenerates the README screenshots by rendering the game's own
// procedural painters (extracted verbatim from game/index.html) onto
// a canvas, framed by the same gallery UI the page presents.
//
// Dev-only tool — the game itself has no dependencies.
//   npm install @napi-rs/canvas   (anywhere; point NODE_PATH at it)
//   node scripts/screenshot.mjs
//
// In a browser you can equally capture the built-in demo states:
//   ?level=1&found=3   ?level=2   ?level=3&found=2&uv=1&uvindex=2   ?level=1&win=1

import { createCanvas } from "@napi-rs/canvas";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..");
const html = readFileSync(join(repo, "game", "index.html"), "utf8");

// Lift the painter code (helpers + three scenes + level registry)
// straight out of the shipped game so screenshots can never drift
// from what players actually see.
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
const painters = script.slice(0, script.lastIndexOf("/* ===", script.indexOf("Game state & interaction")));
const { SceneGraph, SeededRNG } = new Function(painters + "\nreturn { SceneGraph, SeededRNG };")();
const LEVELS = SceneGraph;

const SERIF = "Georgia, 'DejaVu Serif', serif";
const INK = "#f4ead8", DIM = "#b9ac93", GOLD = "#d9a441", GOLD_SOFT = "#e8c476";

function activeDiffs(level, seed) {
  return new SeededRNG(seed ^ ((level + 1) * 0x9e3779b9)).pick(LEVELS[level].mutations, 7);
}
function sceneCanvas(level, twin, seed) {
  const c = createCanvas(800, 600);
  const ids = twin ? activeDiffs(level, seed).map(d => d.id) : [];
  LEVELS[level].paint(c.getContext("2d"), new Set(ids));
  return c;
}

function ring(ctx, d, scale, ox, oy) {
  const x = ox + d.x * scale, y = oy + d.y * scale;
  const rx = (d.rx || d.r) * 0.82 * scale, ry = (d.ry || d.r) * 0.82 * scale;
  ctx.save();
  ctx.shadowBlur = 16; ctx.shadowColor = "rgba(232,196,118,0.9)";
  const g = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  g.addColorStop(0, "#ffe9b8"); g.addColorStop(0.5, "#d9a441"); g.addColorStop(1, "#f0d18a");
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = g; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.ellipse(x, y, rx + 5, ry + 5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(232,196,118,0.4)"; ctx.lineWidth = 1.3; ctx.stroke();
  const bx = x + rx * 0.71, by = y - ry * 0.71;
  ctx.shadowBlur = 12; ctx.shadowColor = "rgba(232,196,118,0.85)";
  ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2);
  const badge = ctx.createLinearGradient(bx, by - 10, bx, by + 10);
  badge.addColorStop(0, "#f0d18a"); badge.addColorStop(1, "#c98f2e");
  ctx.fillStyle = badge; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#3a2a08"; ctx.font = `11px ${SERIF}`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("★", bx, by + 1);
  ctx.restore();
}

function compose({ level, found = 0, time = "0:47", misses = 1, hints = 3, win = false, seed = 12345, lens = false, lensIndex = 0, uv = false, uvIndex = 0 }) {
  const diffs = activeDiffs(level, seed);
  const W = 1400, H = 1140;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#171a38"); bg.addColorStop(1, "#0b0d1d");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const halo = ctx.createRadialGradient(W / 2, -60, 0, W / 2, -60, 760);
  halo.addColorStop(0, "rgba(64,72,140,0.55)"); halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo; ctx.fillRect(0, 0, W, 620);

  // ambient gilded dust, matching the page's slow drifting motes
  const dustRng = new SeededRNG(20261216);
  for (let i = 0; i < 96; i++) {
    const x = dustRng.next() * W, y = dustRng.next() * H;
    const r = 0.8 + dustRng.next() * 2.1;
    const a = 0.10 + dustRng.next() * 0.34;
    ctx.globalAlpha = a * 0.22; ctx.fillStyle = GOLD_SOFT;
    ctx.beginPath(); ctx.arc(x, y, r * 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = "#ffe9b8";
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.textAlign = "center";
  ctx.fillStyle = GOLD_SOFT;
  ctx.font = `15px ${SERIF}`;
  ctx.fillText("A   S P O T - T H E - D I F F E R E N C E   A T E L I E R", W / 2, 52);

  const titleGrad = ctx.createLinearGradient(W / 2 - 360, 66, W / 2 + 360, 132);
  titleGrad.addColorStop(0, "#b9832f"); titleGrad.addColorStop(0.3, "#e8c476");
  titleGrad.addColorStop(0.52, "#fff7d6"); titleGrad.addColorStop(0.74, "#e8c476");
  titleGrad.addColorStop(1, "#b9832f");
  ctx.fillStyle = titleGrad;
  ctx.font = `64px ${SERIF}`;
  ctx.fillText("S P O T   T H E   S E V E N", W / 2, 128);

  ctx.fillStyle = DIM; ctx.font = `italic 19px ${SERIF}`;
  ctx.fillText("Two paintings, near twins. Seven quiet differences hide between them — can your eye find them all?", W / 2, 162);

  const rule = ctx.createLinearGradient(W / 2 - 130, 0, W / 2 + 130, 0);
  rule.addColorStop(0, "rgba(217,164,65,0)"); rule.addColorStop(0.5, GOLD);
  rule.addColorStop(1, "rgba(217,164,65,0)");
  ctx.fillStyle = rule; ctx.fillRect(W / 2 - 130, 182, 260, 1.5);

  // level tabs, with the localStorage gallery-best line under each name
  const sampleBests = [
    { stars: 3, time: "1:14" }, { stars: 2, time: "2:08" }, { stars: 1, time: "3:41" },
  ];
  let tx = W / 2 - 470;
  LEVELS.forEach((lv, i) => {
    const label = `${i + 1} · ${lv.name}`;
    ctx.font = `17px ${SERIF}`;
    const w = ctx.measureText(label).width + 44;
    ctx.beginPath(); ctx.roundRect(tx, 198, w, 56, 20);
    if (i === level) {
      const g = ctx.createLinearGradient(0, 198, 0, 254);
      g.addColorStop(0, "#f0d18a"); g.addColorStop(1, GOLD);
      ctx.fillStyle = g; ctx.fill();
      ctx.fillStyle = "#191228";
    } else {
      ctx.fillStyle = "rgba(31,35,64,0.85)"; ctx.fill();
      ctx.strokeStyle = "#3a3f63"; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = DIM;
    }
    ctx.fillText(label, tx + w / 2, 222);
    const best = sampleBests[i];
    ctx.font = `12px ${SERIF}`;
    ctx.fillStyle = i === level ? "#5c4514" : DIM;
    ctx.fillText(`Best ${"★".repeat(best.stars)}${"☆".repeat(3 - best.stars)} · ${best.time}`, tx + w / 2, 243);
    tx += w + 14;
  });

  // HUD stats
  const stats = [
    ["FOUND", `${found} / 7`], ["TIME", time], ["MISSES", String(misses)],
  ];
  let hx = W / 2 - 527;
  stats.forEach(([label, value]) => {
    ctx.beginPath(); ctx.roundRect(hx, 268, 138, 98, 14);
    ctx.fillStyle = "rgba(23,26,46,0.9)"; ctx.fill();
    ctx.strokeStyle = "#3a3f63"; ctx.stroke();
    ctx.fillStyle = DIM; ctx.font = `12px ${SERIF}`;
    ctx.fillText(label.split("").join(" "), hx + 69, 298);
    ctx.fillStyle = INK; ctx.font = `32px ${SERIF}`;
    ctx.fillText(value, hx + 69, 338);
    hx += 150;
  });
  // seven gilded progress gems: translucent slots, lit gems glow
  for (let i = 0; i < 7; i++) {
    const gx = W / 2 - 527 + 22 + i * 16, gy = 352;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.PI / 4);
    if (i < found) {
      const gg = ctx.createLinearGradient(-7, -7, 7, 7);
      gg.addColorStop(0, "#fff7d6"); gg.addColorStop(0.45, "#f0d18a");
      gg.addColorStop(0.78, GOLD); gg.addColorStop(1, "#9a6a1f");
      ctx.shadowColor = "rgba(232,196,118,0.95)"; ctx.shadowBlur = 10;
      ctx.fillStyle = gg; ctx.fillRect(-5.5, -5.5, 11, 11);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,247,214,0.75)";
    } else {
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = "rgba(217,164,65,0.16)"; ctx.fillRect(-5, -5, 10, 10);
      ctx.strokeStyle = GOLD_SOFT;
    }
    ctx.lineWidth = 1.2; ctx.strokeRect(i < found ? -5.5 : -5, i < found ? -5.5 : -5,
                                         i < found ? 11 : 10, i < found ? 11 : 10);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  // hint + restart buttons
  [[`✦ Hint · ${hints} left`, 158], [lens ? "◎ Magnifier · on" : "◎ Magnifier · M", 178],
   [uv ? "◉ UV Inspect · on" : "◉ UV Inspect · U", 172], ["↺ Restart", 122]].forEach(([label, w]) => {
    ctx.beginPath(); ctx.roundRect(hx, 268, w, 98, 14);
    ctx.fillStyle = "rgba(217,164,65,0.08)"; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.stroke();
    ctx.fillStyle = GOLD_SOFT; ctx.font = `17px ${SERIF}`;
    ctx.fillText(label, hx + w / 2, 324);
    hx += w + 12;
  });

  // the twin paintings
  const pw = 648, ph = 486, py = 392;
  [0, 1].forEach((side) => {
    const px = side === 0 ? 36 : W - 36 - pw;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph + 58, 18);
    const fg = ctx.createLinearGradient(0, py, 0, py + ph + 58);
    fg.addColorStop(0, "#1f2340"); fg.addColorStop(1, "#171a2e");
    ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = "#3a3f63"; ctx.stroke();

    ctx.save();
    ctx.beginPath(); ctx.roundRect(px + 12, py + 12, pw - 24, ph - 24, 11); ctx.clip();
    ctx.drawImage(sceneCanvas(level, side === 1, seed), px + 12, py + 12, pw - 24, ph - 24);
    const scale = (pw - 24) / 800;
    for (let i = 0; i < found; i++)
      ring(ctx, diffs[i], scale, px + 12, py + 12);
    ctx.restore();

    ctx.textAlign = "left"; ctx.fillStyle = INK; ctx.font = `19px ${SERIF}`;
    ctx.fillText(LEVELS[level].name, px + 16, py + ph + 34);
    ctx.textAlign = "right"; ctx.fillStyle = DIM; ctx.font = `15px ${SERIF}`;
    ctx.fillText(side === 0 ? "O R I G I N A L" : "T H E   T W I N", px + pw - 16, py + ph + 34);
    ctx.textAlign = "center";
  });

  if (uv) {
    // UV Inspection Mode: deep-blue veil over both paintings, a radial
    // pool of light at the same spot on each twin, found rings relit on
    // top, and the cold–hot reticle glowing gold at the focus.
    const d = diffs[uvIndex], scale = (pw - 24) / 800;
    [0, 1].forEach((side) => {
      const px = (side === 0 ? 36 : W - 36 - pw) + 12, py2 = py + 12;
      const cx = px + d.x * scale, cy = py2 + d.y * scale, R = 175 * scale;
      ctx.save();
      ctx.beginPath(); ctx.roundRect(px, py2, pw - 24, ph - 24, 11); ctx.clip();
      // veil on its own canvas so destination-out cuts only the veil,
      // mirroring the game's separate overlay canvas
      const veil = createCanvas(pw - 24, ph - 24);
      const vctx = veil.getContext("2d");
      vctx.fillStyle = "rgba(10,12,44,0.80)";
      vctx.fillRect(0, 0, pw - 24, ph - 24);
      vctx.globalCompositeOperation = "destination-out";
      const pool = vctx.createRadialGradient(cx - px, cy - py2, 0, cx - px, cy - py2, R);
      pool.addColorStop(0, "rgba(0,0,0,1)");
      pool.addColorStop(0.55, "rgba(0,0,0,0.92)");
      pool.addColorStop(0.85, "rgba(0,0,0,0.35)");
      pool.addColorStop(1, "rgba(0,0,0,0)");
      vctx.fillStyle = pool;
      vctx.beginPath(); vctx.arc(cx - px, cy - py2, R, 0, Math.PI * 2); vctx.fill();
      ctx.drawImage(veil, px, py2);
      const tint = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      tint.addColorStop(0, "rgba(150,120,255,0.10)");
      tint.addColorStop(0.7, "rgba(120,90,255,0.05)");
      tint.addColorStop(1, "rgba(120,90,255,0)");
      ctx.fillStyle = tint;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      // found differences stay lit above the veil
      for (let i = 0; i < found; i++) ring(ctx, diffs[i], scale, px, py2);
      ctx.shadowBlur = 20; ctx.shadowColor = "rgba(232,196,118,0.85)";
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.86, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(232,196,118,0.9)"; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.86 + 6, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(168,140,255,0.45)"; ctx.lineWidth = 1.4; ctx.stroke();
      // proximity reticle at full heat on the twin side
      if (side === 1) {
        ctx.shadowBlur = 18; ctx.shadowColor = "rgba(232,196,118,0.95)";
        ctx.strokeStyle = "rgba(232,196,118,1)"; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(cx, cy, 27, 0, Math.PI * 2); ctx.stroke();
        ctx.shadowBlur = 0; ctx.lineCap = "round";
        [[0,-42,0,-15],[0,15,0,42],[-42,0,-15,0],[15,0,42,0]].forEach(([a,b,c,e]) => {
          ctx.beginPath(); ctx.moveTo(cx + a, cy + b); ctx.lineTo(cx + c, cy + e);
          ctx.lineWidth = 3; ctx.stroke();
        });
        ctx.fillStyle = "#ffe9b8";
        ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
  }

  if (lens) {
    // MagnifierLens focused on the first active difference, twin side
    const d = diffs[lensIndex], scale = (pw - 24) / 800;
    const px = W - 36 - pw + 12, py2 = py + 12;
    const cx = px + d.x * scale, cy = py2 + d.y * scale, R = 112 * scale * 1.35;
    const twin = sceneCanvas(level, true, seed);
    ctx.save();
    ctx.shadowBlur = 24; ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = "#101224"; ctx.fill(); ctx.shadowBlur = 0; ctx.clip();
    const srcR = (R / scale) / 1.8;
    ctx.drawImage(twin, d.x - srcR, d.y - srcR, srcR * 2, srcR * 2, cx - R, cy - R, R * 2, R * 2);
    const sheen = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    sheen.addColorStop(0, "rgba(255,255,255,0.20)"); sheen.addColorStop(0.45, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ctx.save();
    ctx.shadowBlur = 16; ctx.shadowColor = "rgba(232,196,118,0.7)";
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    const rim = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    rim.addColorStop(0, "#ffe9b8"); rim.addColorStop(0.5, "#c98f2e"); rim.addColorStop(1, "#f0d18a");
    ctx.strokeStyle = rim; ctx.lineWidth = 6; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
    ctx.lineTo(cx + R * 0.72 + 40, cy + R * 0.72 + 40); ctx.stroke();
    ctx.fillStyle = "rgba(23,18,40,0.78)";
    ctx.beginPath(); ctx.roundRect(cx - 34, cy + R - 24, 68, 20, 10); ctx.fill();
    ctx.fillStyle = GOLD_SOFT; ctx.font = `12px ${SERIF}`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("1.8× loupe", cx, cy + R - 13);
    ctx.restore();
  }

  ctx.fillStyle = GOLD_SOFT; ctx.font = `italic 20px ${SERIF}`;
  ctx.fillText(
    found === 0
      ? "Click either painting where they disagree. A miss adds five seconds."
      : uv ? "The UV lamp is lit — sweep the pool of light across both twins. Press U to douse it."
      : lens ? "The gallery loupe is raised — glide it over the paintwork. Press M to lower it." : `✦ ${diffs[found - 1].label}. ${7 - found} still hiding…`,
    W / 2, py + ph + 102);

  if (win) {
    ctx.fillStyle = "rgba(7,8,18,0.72)"; ctx.fillRect(0, 0, W, H);
    const cw = 560, ch = 430, cx = (W - cw) / 2, cy = (H - ch) / 2;
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 24);
    const cg = ctx.createLinearGradient(0, cy, 0, cy + ch);
    cg.addColorStop(0, "#242949"); cg.addColorStop(1, "#151832");
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6; ctx.stroke();

    ctx.fillStyle = GOLD_SOFT; ctx.font = `14px ${SERIF}`;
    ctx.fillText("T H E   T W I N S   A G R E E   A T   L A S T", W / 2, cy + 62);
    ctx.fillStyle = INK; ctx.font = `42px ${SERIF}`;
    ctx.fillText("Masterpiece Complete", W / 2, cy + 118);
    ctx.font = `58px ${SERIF}`;
    [-86, 0, 86].forEach((dx) => {
      ctx.fillStyle = GOLD;
      ctx.shadowColor = "rgba(217,164,65,0.8)"; ctx.shadowBlur = 22;
      ctx.fillText("★", W / 2 + dx, cy + 196);
      ctx.shadowBlur = 0;
    });
    ctx.fillStyle = DIM; ctx.font = `20px ${SERIF}`;
    ctx.fillText(`All seven differences found in ${time}`, W / 2, cy + 238);
    ctx.fillText(`with ${misses} miss and 0 hints.`, W / 2, cy + 266);
    ctx.fillText("A flawless eye — the gallery applauds you.", W / 2, cy + 294);
    ctx.fillStyle = GOLD_SOFT; ctx.font = `16px ${SERIF}`;
    ctx.fillText("Gallery best · ★★★ · 1:14", W / 2, cy + 320);

    [["Play again", false], ["Next painting →", true]].forEach(([label, primary], i) => {
      const bw = 210, bx = W / 2 + (i === 0 ? -bw - 10 : 10), by = cy + 336;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, 56, 14);
      if (primary) {
        const g = ctx.createLinearGradient(0, by, 0, by + 56);
        g.addColorStop(0, "#f0d18a"); g.addColorStop(1, GOLD);
        ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = "#191228";
      } else {
        ctx.fillStyle = "rgba(217,164,65,0.08)"; ctx.fill();
        ctx.strokeStyle = GOLD; ctx.stroke(); ctx.fillStyle = GOLD_SOFT;
      }
      ctx.font = `19px ${SERIF}`;
      ctx.fillText(label, bx + bw / 2, by + 36);
    });
  }
  return canvas;
}

mkdirSync(join(repo, "screenshots"), { recursive: true });
const shots = [
  ["01-harbor-in-progress.jpg", { level: 0, found: 3, time: "0:47", misses: 1, seed: 12345 }],
  ["02-forest-cafe.jpg",        { level: 1, found: 0, time: "0:03", misses: 0, seed: 777 }],
  ["03-alpine-lake.jpg",        { level: 2, found: 2, time: "1:12", misses: 2, seed: 12345, uv: true, uvIndex: 2 }],
  ["04-victory.jpg",            { level: 0, found: 7, time: "1:14", misses: 1, win: true, seed: 12345 }],
];
for (const [name, opts] of shots) {
  writeFileSync(join(repo, "screenshots", name), compose(opts).toBuffer("image/jpeg", { quality: 0.92 }));
  console.log("wrote screenshots/" + name);
}
