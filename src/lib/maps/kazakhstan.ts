import { geoConicEqualArea, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldData from "world-atlas/countries-50m.json";
import { kzRegions } from "@/data/geo";

// Kazakhstan outline and region marker points, computed on the server so no map data ships to the browser.
// The atlas has country borders only, so regions are shown as markers, not shapes.
export const KZ_MAP = { width: 1000, height: 560 } as const;

const topo = worldData as unknown as Topology;
const kz = (feature(topo, topo.objects.countries as GeometryCollection) as FeatureCollection<Geometry>).features.find(
  (f) => f.id === "398",
) as Feature<Geometry>;

const projection = geoConicEqualArea().parallels([45, 52]).rotate([-67, 0]).fitExtent(
  [
    [20, 20],
    [KZ_MAP.width - 20, KZ_MAP.height - 20],
  ],
  kz,
);

const round = (d: string | null) => (d ?? "").replace(/(\d+\.\d)\d+/g, "$1");

export const kzOutline = round(geoPath(projection)(kz));
export const kzPoints = kzRegions.map((r) => {
  const [x, y] = projection([r.lon, r.lat]) ?? [0, 0];
  return { code: r.code, kind: r.kind, x: Math.round(x), y: Math.round(y) };
});
