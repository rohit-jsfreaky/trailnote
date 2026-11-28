// Builds the sample GPX: the Ben Nevis Mountain Path as mapped in OpenStreetMap (relation 4004229, read through
// Waymarked Trails' API), with heights from Open-Meteo's elevation API (Copernicus DEM, 90 m). Run once:
// node --experimental-strip-types scripts/make-gpx.ts
import { writeFileSync } from "node:fs";

const R = 6378137;
const toLatLon = ([x, y]: number[]) => [(Math.atan(Math.exp(y / R)) * 2 - Math.PI / 2) * (180 / Math.PI), (x / R) * (180 / Math.PI)];
const dist = (a: number[], b: number[]) => {
  const r = Math.PI / 180;
  const h = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
};

const d = await (await fetch("https://hiking.waymarkedtrails.org/api/v1/details/relation/4004229")).json();
let line: number[][] = [];
for (const w of d.route.main[0].ways) {
  let pts = (w.geometry.coordinates as number[][]).map(toLatLon);
  if (w.direction === -1) pts = pts.reverse();
  // Join ways end to end, flipping a way that starts at the wrong end.
  if (line.length && dist(line.at(-1)!, pts[0]) > dist(line.at(-1)!, pts.at(-1)!)) pts = pts.reverse();
  line = line.concat(line.length ? pts.slice(1) : pts);
}
// The walk goes up: start at the lower end.
const kept = [line[0]];
for (const p of line) if (dist(kept.at(-1)!, p) >= 25) kept.push(p);
if (kept.at(-1) !== line.at(-1)) kept.push(line.at(-1)!);
const ele: number[] = [];
for (let i = 0; i < kept.length; i += 100) {
  const chunk = kept.slice(i, i + 100);
  const r = await (await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${chunk.map((p) => p[0].toFixed(5)).join(",")}&longitude=${chunk.map((p) => p[1].toFixed(5)).join(",")}`)).json();
  ele.push(...r.elevation);
}
let pts = kept.map((p, i) => ({ lat: p[0], lon: p[1], ele: ele[i] }));
if (pts[0].ele > pts.at(-1)!.ele) pts = pts.reverse();
const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Route: OpenStreetMap relation 4004229 "Ben Nevis Mountain Path", © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright), via Waymarked Trails. Heights: Open-Meteo elevation API (Copernicus DEM GLO-90), CC BY 4.0. Points thinned to one every 25 m. -->
<gpx version="1.1" creator="Trailnote sample" xmlns="http://www.topografix.com/GPX/1/1">
  <trk>
    <name>Ben Nevis Mountain Path</name>
    <trkseg>
${pts.map((p) => `      <trkpt lat="${p.lat.toFixed(6)}" lon="${p.lon.toFixed(6)}"><ele>${p.ele.toFixed(1)}</ele></trkpt>`).join("\n")}
    </trkseg>
  </trk>
</gpx>
`;
writeFileSync(new URL("../public/samples/ben-nevis.gpx", import.meta.url), gpx);
let total = 0;
for (let i = 1; i < pts.length; i++) total += dist([pts[i - 1].lat, pts[i - 1].lon], [pts[i].lat, pts[i].lon]);
console.log(pts.length, "points", Math.round(total), "m", pts[0].ele, "→", Math.max(...pts.map((p) => p.ele)), "start", pts[0].lat, pts[0].lon);
