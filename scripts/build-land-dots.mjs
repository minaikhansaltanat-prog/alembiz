// Builds src/data/land-dots.json: an evenly spaced dot grid over land (for the hero globe).
// Each dot is [lon*10, lat*10, kz] where kz = 1 inside Kazakhstan. Run: node scripts/build-land-dots.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { geoContains } from 'd3-geo';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const land = feature(require('world-atlas/land-110m.json'), require('world-atlas/land-110m.json').objects.land);
const countries = require('world-atlas/countries-110m.json');
const kaz = feature(countries, countries.objects.countries).features.find((f) => String(f.id) === '398');

const STEP = 2.4; // degrees between rows; columns are widened by 1/cos(lat) to keep spacing even
const dots = [];
for (let lat = -58; lat <= 82; lat += STEP) {
  const stepLon = STEP / Math.max(Math.cos((lat * Math.PI) / 180), 0.2);
  for (let lon = -180; lon < 180; lon += stepLon) {
    const p = [lon, lat];
    if (!geoContains(land, p)) continue;
    dots.push([Math.round(lon * 10), Math.round(lat * 10), geoContains(kaz, p) ? 1 : 0]);
  }
}
const out = path.join(here, '..', 'src', 'data', 'land-dots.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(dots));
console.log(`${dots.length} land dots, ${dots.filter((d) => d[2]).length} in Kazakhstan, ${(fs.statSync(out).size / 1024).toFixed(1)} KB`);
