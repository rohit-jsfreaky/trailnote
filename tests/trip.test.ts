import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkpoints, naismith, outAndBack, parseGpx, profile, sunset, toValues } from "../templates/_shared/trip.ts";

const gpx = readFileSync(new URL("../public/samples/ben-nevis.gpx", import.meta.url), "utf8");

test("GPX: track points with heights, route points, the name; not-GPX is refused", () => {
  const g = parseGpx(gpx);
  assert.equal(g.name, "Ben Nevis Mountain Path");
  assert.ok(g.points.length > 200 && g.points[0].ele !== undefined);
  const rte = parseGpx('<gpx><rte><name><![CDATA[Loop]]></name><rtept lat="1" lon="2"/><rtept lat="1.01" lon="2"/></rte></gpx>');
  assert.equal(rte.name, "Loop");
  assert.equal(rte.points.length, 2);
  assert.throws(() => parseGpx("<kml></kml>"), /isn't a GPX/);
});

test("Naismith: 1 h per 5 km plus 1 h per 600 m, times the pace", () => {
  assert.equal(naismith(10, 600), 180);
  assert.equal(naismith(10, 600, 1.5), 270);
});

test("out and back doubles the distance and the climb", () => {
  const p = profile(parseGpx(gpx).points);
  const ob = outAndBack(p);
  assert.ok(Math.abs(ob.distance - 2 * p.distance) < 1e-9);
  assert.equal(ob.ascent, p.ascent + p.descent);
  const c = checkpoints(ob, "08:30", 1, 2, true);
  assert.equal(c[0].at, "08:30");
  assert.ok(c.some((x) => x.label === "Summit, turn back"));
  assert.equal(c.at(-1)!.label, "Back at the start");
});

test("sunset: Fort William, mid-May, British Summer Time", () => {
  const s = sunset(56.81, -5.08, "2027-05-15", 60)!;
  assert.ok(s >= "21:20" && s <= "21:40", s);
});

test("the sample plan: back by 15:27, alarm at 17:27", () => {
  const g = parseGpx(gpx);
  const v = toValues(g.name!, g.points, { date: "2026-11-28", walkDate: "2027-05-15", start: "08:30", pace: 1.3, outBack: true, buffer: 120, offset: 60 });
  assert.deepEqual([v.distance, v.finish, v.alarm, v.lateNight], [15.1, "15:27", "17:27", false]);
  assert.ok(v.profile.length <= 200);
});
