import { geoGraticule, geoNaturalEarth1, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldData from "world-atlas/countries-110m.json";
import { bricsInvited, bricsMembers, bricsPartners, KAZAKHSTAN } from "@/data/brics";

// Server-rendered map: no map library ships to the browser. Country ids are ISO 3166-1 numeric codes.
type Kind = "member" | "invited" | "partner" | "kz";
const kindOf = (id: string): Kind | null => {
  if (id === KAZAKHSTAN) return "kz";
  if ((bricsMembers as readonly string[]).includes(id)) return "member";
  if ((bricsInvited as readonly string[]).includes(id)) return "invited";
  if ((bricsPartners as readonly string[]).includes(id)) return "partner";
  return null;
};

const topo = worldData as unknown as Topology;
const all = feature(topo, topo.objects.countries as GeometryCollection) as FeatureCollection<Geometry>;
const land = all.features.filter((f) => f.id !== "010"); // no Antarctica

// Collects a shape as compact SVG: integer coordinates, relative commands, no zero-length segments.
// The map is rendered into the HTML and again into the RSC payload, so every byte here is paid twice.
class CompactPath {
  d = "";
  private x = 0;
  private y = 0;
  private sx = 0;
  private sy = 0;
  private cmd = "";
  moveTo(x: number, y: number) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    this.d += `m${rx - this.x},${ry - this.y}`;
    this.x = this.sx = rx;
    this.y = this.sy = ry;
    this.cmd = "m";
  }
  lineTo(x: number, y: number) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const ddx = rx - this.x;
    const ddy = ry - this.y;
    if (!ddx && !ddy) return;
    this.d += `${this.cmd === "l" ? " " : "l"}${ddx},${ddy}`;
    this.cmd = "l";
    this.x = rx;
    this.y = ry;
  }
  closePath() {
    this.d += "z";
    this.x = this.sx;
    this.y = this.sy;
    this.cmd = "z";
  }
  beginPath() {}
  arc() {} // only used by d3 for point features; the map has none
}

const sphere = { type: "Sphere" } as const;
const projection = geoNaturalEarth1().fitWidth(1000, sphere);
const path = geoPath(projection);
const compact = (shape: Parameters<typeof path>[0]): string => {
  const ctx = new CompactPath();
  geoPath(projection, ctx)(shape);
  return ctx.d;
};
const [[bx0, by0], [bx1, by1]] = path.bounds({ type: "FeatureCollection", features: land });
const pad = 10;
const viewBox = `${(bx0 - pad).toFixed(1)} ${(by0 - pad).toFixed(1)} ${(bx1 - bx0 + pad * 2).toFixed(1)} ${(by1 - by0 + pad * 2).toFixed(1)}`;

// Unmarked land is one path; marked countries are drawn on top as their own paths (so nothing is stored twice).
const unmarked = land.filter((f) => kindOf(String(f.id)) === null && path.area(f) > 6); // drop specks smaller than ~6 px²
const landD = compact({ type: "FeatureCollection", features: unmarked });
const graticuleD = compact(geoGraticule().step([30, 30])());
const marked = land
  .map((f: Feature<Geometry>) => ({ id: String(f.id), kind: kindOf(String(f.id)), d: compact(f) }))
  .filter((c): c is { id: string; kind: Kind; d: string } => c.kind !== null && c.d !== "");
const kzFeature = land.find((f) => String(f.id) === KAZAKHSTAN);
const kzPoint = kzFeature ? path.centroid(kzFeature) : null;

export function BricsMap({ label, names }: { label: string; names: Record<string, string> }) {
  return (
    <svg viewBox={viewBox} className="brics-map" role="img" aria-label={label}>
      <defs>
        <pattern id="brics-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="2.2" height="5" fill="#7f99d4" />
        </pattern>
      </defs>
      <path d={graticuleD} fill="none" stroke="rgb(214 224 243 / 0.07)" strokeWidth="0.5" />
      <path className="land" d={landD} />
      {marked.map((c) => (
        <path key={c.id} data-id={c.id} className={`c-${c.kind}`} d={c.d}>
          <title>{names[c.id] ?? c.id}</title>
        </path>
      ))}
      {kzPoint && (
        <g transform={`translate(${kzPoint[0].toFixed(1)} ${kzPoint[1].toFixed(1)})`} aria-hidden>
          <circle r="6" fill="none" stroke="#e6c77a" strokeWidth="1.4" style={{ transformBox: "fill-box", transformOrigin: "center", animation: "pulse-ring 2.6s ease-out infinite" }} />
          <circle r="3.4" fill="#0f1e45" stroke="#f6edd6" strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
}
