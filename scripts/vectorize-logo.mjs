// Vectorizes brand/alembiz-logo-original.jpg into SVG logo variants (full emblem, compact mark, horizontal lock-up).
// The source is a low-resolution JPEG screenshot, so this is an automatic trace, good for web use.
// For print / engraving a designer should redraw it (see CLAUDE.md, step 1).
//
// Usage: node scripts/vectorize-logo.mjs [source.jpg] [outDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import potrace from 'potrace';
import opentype from 'opentype.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const SRC = process.argv[2] ?? path.join(root, 'brand', 'alembiz-logo-original.jpg');
const BRAND_DIR = process.argv[3] ?? path.join(root, 'brand');
const WEB_DIR = path.join(root, 'web', 'public', 'brand');
// the site recolors these three with CSS masks (currentColor), so it only needs the base files
const WEB_FILES = ['logo-full.svg', 'logo-mark.svg', 'logo-lockup.svg'];

const SCALE = 3; // trace at 3x for smoother curves
const BLUE = '#2F51A0';
const GOLD = '#C8A04A';
const NAVY = '#0F1E45';
const COLORS = { '': BLUE, '-white': '#FFFFFF', '-gold': GOLD, '-black': '#000000' };

// ---------- 1. read pixels, build a "blueness" field ----------
const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const bn = new Uint8Array(W * H); // 0..255, how "logo-blue" a pixel is (black frame and white paper -> 0)
for (let i = 0; i < W * H; i++) {
  const t = (data[i * 3 + 2] - data[i * 3]) / 113; // (B - R) of Alem Blue (160 - 47)
  bn[i] = Math.round(Math.max(0, Math.min(1, t)) * 255);
}
const hard = (i) => bn[i] > 127;

// ---------- 2. connected components at 1x ----------
const labels = new Int32Array(W * H).fill(-1);
const comps = [];
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const s = y * W + x;
    if (!hard(s) || labels[s] !== -1) continue;
    const c = { id: comps.length, area: 0, x0: x, y0: y, x1: x, y1: y };
    const stack = [s];
    labels[s] = c.id;
    while (stack.length) {
      const p = stack.pop();
      const px = p % W;
      const py = (p / W) | 0;
      c.area++;
      if (px < c.x0) c.x0 = px;
      if (px > c.x1) c.x1 = px;
      if (py < c.y0) c.y0 = py;
      if (py > c.y1) c.y1 = py;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = px + dx;
          const ny = py + dy;
          if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (hard(q) && labels[q] === -1) {
            labels[q] = c.id;
            stack.push(q);
          }
        }
      }
    }
    comps.push(c);
  }
}
const real = comps.filter((c) => c.area >= 12); // drop JPEG specks
const globeComp = real.reduce((a, b) => (b.area > a.area ? b : a)); // globe + wreath are one blob
// palms: the wide component just under the globe, above the bottom motto
const palmsComp = real.find((c) => c.y0 > 740 && c.y1 < 880 && c.x1 - c.x0 > 300);
if (!palmsComp) throw new Error('palms component not found - source image changed?');

// ---------- 3. fit the globe ring (to cut the wreath away for the compact mark) ----------
const gcx0 = (globeComp.x0 + globeComp.x1) / 2;
const ringPts = [];
{
  const cy0 = 453;
  for (let deg = 0; deg < 360; deg += 2) {
    const a = (deg * Math.PI) / 180;
    // walk outwards from inside the ring, find end of the first continuous blue run starting at r in [255..300]
    let r = 240;
    while (r < 340) {
      const x = Math.round(gcx0 + r * Math.cos(a));
      const y = Math.round(cy0 + r * Math.sin(a));
      if (hard(y * W + x) && labels[y * W + x] === globeComp.id) break;
      r++;
    }
    // the ring starts at its inner edge; follow the run
    let end = r;
    while (end < 345) {
      const x = Math.round(gcx0 + end * Math.cos(a));
      const y = Math.round(cy0 + end * Math.sin(a));
      if (!hard(y * W + x)) break;
      end++;
    }
    ringPts.push({ a, r: end });
  }
}
const sorted = [...ringPts].sort((p, q) => p.r - q.r);
const medR = sorted[sorted.length >> 1].r;
const inliers = ringPts.filter((p) => Math.abs(p.r - medR) <= 4);
// least-squares circle through inlier points (x = gcx0 + r cos, y = 453 + r sin)
let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0;
for (const p of inliers) {
  const x = gcx0 + p.r * Math.cos(p.a);
  const y = 453 + p.r * Math.sin(p.a);
  const z = x * x + y * y;
  sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; sxz += x * z; syz += y * z;
}
const n = inliers.length;
let sz = 0;
for (const p of inliers) {
  const x = gcx0 + p.r * Math.cos(p.a);
  const y = 453 + p.r * Math.sin(p.a);
  sz += x * x + y * y;
}
// solve [sxx sxy sx; sxy syy sy; sx sy n] * [A B C] = [sxz syz sz]
const M = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, n]];
const V = [sxz, syz, sz];
const det3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
const D = det3(M);
const col = (k) => M.map((row, i) => row.map((v, j) => (j === k ? V[i] : v)));
const A = det3(col(0)) / D;
const B = det3(col(1)) / D;
const C = det3(col(2)) / D;
const cx = A / 2;
const cy = B / 2;
const R = Math.sqrt(C + cx * cx + cy * cy);
console.log(`globe ring: center (${cx.toFixed(1)}, ${cy.toFixed(1)}), R_out ~ ${R.toFixed(1)}, inliers ${n}/${ringPts.length}`);
const CUT_R = R + 2; // keep the ring, drop the wreath ribbons touching it

// ---------- 4. gates (which pixels belong to which logo version) ----------
const palmGate1x = new Uint8Array(W * H);
for (let y = palmsComp.y0 - 2; y <= palmsComp.y1 + 2; y++) {
  for (let x = palmsComp.x0 - 2; x <= palmsComp.x1 + 2; x++) {
    // dilate the palms component by 2px so antialiased edges survive
    for (let dy = -2; dy <= 2 && !palmGate1x[y * W + x]; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const q = (y + dy) * W + (x + dx);
        if (labels[q] === palmsComp.id) {
          palmGate1x[y * W + x] = 1;
          break;
        }
      }
    }
  }
}

// ---------- 5. upscale the blueness field and build the bitmaps ----------
const upRaw = await sharp(Buffer.from(bn), { raw: { width: W, height: H, channels: 1 } })
  .resize(W * SCALE, H * SCALE, { kernel: 'lanczos3' })
  .toColourspace('b-w')
  .raw()
  .toBuffer({ resolveWithObject: true });
const UW = upRaw.info.width;
const UH = upRaw.info.height;
const UC = upRaw.info.channels; // sharp may hand back more than one channel
const up = { at: (i) => upRaw.data[i * UC] };

function bitmap(gate) {
  const out = Buffer.alloc(UW * UH, 255);
  let minX = UW, minY = UH, maxX = 0, maxY = 0;
  for (let y = 0; y < UH; y++) {
    for (let x = 0; x < UW; x++) {
      const i = y * UW + x;
      if (up.at(i) > 127 && gate(x / SCALE, y / SCALE)) {
        out[i] = 0;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { out, bbox: [minX / SCALE, minY / SCALE, (maxX + 1) / SCALE, (maxY + 1) / SCALE] };
}

async function blurred(bmp, sigma) {
  const { data: buf, info: bi } = await sharp(bmp.out, { raw: { width: UW, height: UH, channels: 1 } })
    .blur(sigma)
    .threshold(128)
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (bi.channels !== 1) throw new Error('unexpected channel count ' + bi.channels);
  return { out: buf, bbox: bmp.bbox };
}

// the frame lines of the screenshot are black, so blueness already excludes them
const fullGate = () => true;
const markGate = (x, y) => {
  const dx = x - cx;
  const dy = y - cy;
  if (dx * dx + dy * dy <= CUT_R * CUT_R) return true; // globe, in the circle
  const xi = Math.min(W - 1, Math.max(0, Math.floor(x)));
  const yi = Math.min(H - 1, Math.max(0, Math.floor(y)));
  return palmGate1x[yi * W + xi] === 1; // open palms
};

function trace(bmp, opts = {}) {
  return new Promise((resolve, reject) => {
    sharp(bmp.out, { raw: { width: UW, height: UH, channels: 1 } })
      .png()
      .toBuffer()
      .then((png) => {
        potrace.trace(png, { threshold: 128, blackOnWhite: true, turdSize: 14, alphaMax: 1, optCurve: true, optTolerance: 0.6, ...opts }, (err, svg) => {
          if (err) return reject(err);
          const d = /<path[^>]*\sd="([^"]+)"/.exec(svg)?.[1];
          if (!d) return reject(new Error('no path in potrace output'));
          resolve(d);
        });
      }, reject);
  });
}

// scale every number in an absolute path (M/C/L/Z) from 3x down to 1x and shorten it
const fmt = (v) => {
  const s = (Math.round(v * 10) / 10).toString();
  return s;
};
const rescale = (d, dx = 0, dy = 0) => {
  let k = 0;
  return d.replace(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi, (m) => {
    const v = parseFloat(m) / SCALE;
    const isX = k % 2 === 0;
    k++;
    return fmt(v + (isX ? dx : dy));
  });
};

const pad = 6;
const full = bitmap(fullGate);
const mark = bitmap(markGate);
const markSoft = await blurred(mark, 7);
const [fullD, markD, markTinyD] = await Promise.all([trace(full), trace(mark), trace(markSoft, { turdSize: 400, optTolerance: 3, alphaMax: 1.3 })]);

const svgOf = (viewBox, body, color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="${color}" role="img" aria-label="ALEMBIZ">${body}</svg>\n`;
const vb = (b) => `${fmt(b[0] - pad)} ${fmt(b[1] - pad)} ${fmt(b[2] - b[0] + 2 * pad)} ${fmt(b[3] - b[1] + 2 * pad)}`;

// ---------- 6. horizontal lock-up: compact mark + "ALEMBIZ" in Montserrat ExtraBold ----------
const fontFile = path.join(here, '..', 'node_modules', '@fontsource', 'montserrat', 'files', 'montserrat-latin-800-normal.woff');
const fbuf = fs.readFileSync(fontFile);
const font = opentype.parse(fbuf.buffer.slice(fbuf.byteOffset, fbuf.byteOffset + fbuf.byteLength));
const markW = mark.bbox[2] - mark.bbox[0];
const markH = mark.bbox[3] - mark.bbox[1];
// cap height of the wordmark = ~44% of the mark height
const capUnits = font.tables.os2.sCapHeight / font.unitsPerEm;
const fontSize = (markH * 0.36) / capUnits;
const gap = markH * 0.2;
const textX = markW + gap;
const globeCenterY = cy - mark.bbox[1]; // center the wordmark on the globe, not on globe + palms
const baseline = globeCenterY + (markH * 0.36) / 2;
const textPath = font.getPath('ALEMBIZ', textX, baseline, fontSize, { letterSpacing: 0.02, kerning: true });
const textD = textPath.toPathData(2);
const textBox = textPath.getBoundingBox();
const lockW = textBox.x2;
const lockBody = `<path transform="translate(${fmt(-mark.bbox[0])} ${fmt(-mark.bbox[1])})" d="${markD.length ? rescale(markD) : ''}"/><path d="${textD}"/>`;
const lockVB = `${-pad} ${-pad} ${fmt(lockW + 2 * pad)} ${fmt(markH + 2 * pad)}`;

// ---------- 7. write files ----------
const files = {};
for (const [suffix, color] of Object.entries(COLORS)) {
  files[`logo-full${suffix}.svg`] = svgOf(vb(full.bbox), `<path fill-rule="evenodd" d="${rescale(fullD)}"/>`, color);
  files[`logo-mark${suffix}.svg`] = svgOf(vb(mark.bbox), `<path fill-rule="evenodd" d="${rescale(markD)}"/>`, color);
  files[`logo-lockup${suffix}.svg`] = svgOf(lockVB, lockBody.replace('<path transform', '<path fill-rule="evenodd" transform'), color);
}
// favicon: white compact mark on an Alem Blue rounded square (readable on light and dark browser chrome)
{
  const side = Math.max(markW, markH) * 1.28;
  const ox = (side - markW) / 2 - mark.bbox[0];
  const oy = (side - markH) / 2 - mark.bbox[1];
  files['favicon.svg'] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${fmt(side)} ${fmt(side)}"><rect width="${fmt(side)}" height="${fmt(side)}" rx="${fmt(side * 0.22)}" fill="${BLUE}"/><path fill="#FFFFFF" fill-rule="evenodd" d="${rescale(markTinyD, ox, oy)}"/></svg>\n`;
}
// "gold on navy" premium variant, ready to drop into certificates and the Charter page
files['logo-full-gold-on-navy.svg'] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb(full.bbox)}" role="img" aria-label="ALEMBIZ"><rect x="${fmt(full.bbox[0] - pad)}" y="${fmt(full.bbox[1] - pad)}" width="${fmt(full.bbox[2] - full.bbox[0] + 2 * pad)}" height="${fmt(full.bbox[3] - full.bbox[1] + 2 * pad)}" fill="${NAVY}"/><path fill="${GOLD}" fill-rule="evenodd" d="${rescale(fullD)}"/></svg>\n`;

const appDir = path.join(root, 'web', 'src', 'app');
fs.writeFileSync(path.join(appDir, 'icon.svg'), files['favicon.svg']);
const fav = Buffer.from(files['favicon.svg']);
fs.writeFileSync(path.join(appDir, 'apple-icon.png'), await sharp(fav, { density: 600 }).resize(180, 180).png().toBuffer());
// .ico container holding one 32x32 PNG
const png32 = await sharp(fav, { density: 600 }).resize(32, 32).png().toBuffer();
const ico = Buffer.alloc(22 + png32.length);
ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
ico[6] = 32; ico[7] = 32; ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(png32.length, 14); ico.writeUInt32LE(22, 18);
png32.copy(ico, 22);
fs.writeFileSync(path.join(appDir, 'favicon.ico'), ico);

fs.mkdirSync(BRAND_DIR, { recursive: true });
for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(BRAND_DIR, name), content);
fs.rmSync(WEB_DIR, { recursive: true, force: true });
fs.mkdirSync(WEB_DIR, { recursive: true });
for (const name of WEB_FILES) fs.writeFileSync(path.join(WEB_DIR, name), files[name]);
for (const [name, content] of Object.entries(files)) console.log(name.padEnd(34), (content.length / 1024).toFixed(1) + ' KB');
console.log('written to', BRAND_DIR, '(all variants) and', WEB_DIR, '(web subset)');
