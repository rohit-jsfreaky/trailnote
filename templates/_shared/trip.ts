/**
 * A GPX route turned into a trip plan someone else can act on: distance, climb, Naismith's time, checkpoints with
 * times, sunset for the day, and the time to raise the alarm. Pure, no imports: the app, the sample script, the
 * templates and the tests share it.
 */

export type Pt = { lat: number; lon: number; ele?: number };

/** Track points (trkpt) or route points (rtept), with their <ele> when the file has it; the first track's name. */
export function parseGpx(text: string): { name?: string; points: Pt[] } {
  if (!/<gpx[\s>]/i.test(text)) throw new Error("That isn't a GPX file. Export the route as GPX from your map app (OS Maps, AllTrails, Komoot, Gaia, Strava…).");
  const points: Pt[] = [];
  for (const m of text.matchAll(/<(?:trkpt|rtept)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:trkpt|rtept)>)/gi)) {
    const lat = Number(m[1].match(/lat\s*=\s*["']([-\d.]+)["']/i)?.[1]);
    const lon = Number(m[1].match(/lon\s*=\s*["']([-\d.]+)["']/i)?.[1]);
    const ele = m[2]?.match(/<ele>\s*([-\d.]+)\s*<\/ele>/i)?.[1];
    if (Number.isFinite(lat) && Number.isFinite(lon)) points.push({ lat, lon, ele: ele !== undefined ? Number(ele) : undefined });
  }
  if (points.length < 2) throw new Error("The GPX has no track or route points.");
  const name = text.match(/<(?:trk|rte)>[\s\S]*?<name>([\s\S]*?)<\/name>/i)?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, "").trim();
  return { name: name || undefined, points };
}

export const haversine = (a: Pt, b: Pt) => {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(h)));
};

export type Profile = { km: number[]; ele: number[]; smooth: number[]; distance: number; ascent: number; descent: number; high: number; low: number; highAt: number };

/** Distance along the route and its heights; climb counted on heights smoothed over 5 points so GPS noise doesn't add up. */
export function profile(points: Pt[]): Profile {
  const km = [0];
  for (let i = 1; i < points.length; i++) km.push(km[i - 1] + haversine(points[i - 1], points[i]) / 1000);
  const raw = points.map((p) => p.ele ?? 0);
  const smooth = raw.map((_, i) => {
    const w = raw.slice(Math.max(0, i - 2), i + 3);
    return w.reduce((s, x) => s + x, 0) / w.length;
  });
  let ascent = 0;
  let descent = 0;
  for (let i = 1; i < smooth.length; i++) {
    const d = smooth[i] - smooth[i - 1];
    if (d > 0) ascent += d;
    else descent -= d;
  }
  const high = Math.max(...raw);
  return { km, ele: raw, smooth, distance: km.at(-1)!, ascent: Math.round(ascent), descent: Math.round(descent), high: Math.round(high), low: Math.round(Math.min(...raw)), highAt: km[raw.indexOf(high)] };
}

/**
 * Naismith's rule: 1 hour for every 5 km, plus 1 hour for every 600 m of ascent; `pace` scales it (1.25 = a quarter
 * slower). Returns minutes.
 */
export const naismith = (km: number, ascentM: number, pace = 1) => Math.round(((km / 5) * 60 + (ascentM / 600) * 60) * pace);

/** An out-and-back walk: the same line back to the start. */
export function outAndBack(p: Profile): Profile {
  const n = p.km.length;
  const km = [...p.km];
  const ele = [...p.ele];
  const smooth = [...p.smooth];
  for (let i = n - 2; i >= 0; i--) {
    km.push(p.distance + (p.distance - p.km[i]));
    ele.push(p.ele[i]);
    smooth.push(p.smooth[i]);
  }
  return { ...p, km, ele, smooth, distance: p.distance * 2, ascent: p.ascent + p.descent, descent: p.descent + p.ascent };
}

export type Checkpoint = { label: string; km: number; ele: number; at: string };

const hhmm = (mins: number) => `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(Math.round(mins % 60)).padStart(2, "0")}`;
export const toMins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
export const duration = (mins: number) => `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, "0")}`;

/** Checkpoints every `every` km plus the high point and the finish, with clock times from the start, Naismith-paced. */
export function checkpoints(p: Profile, start: string, pace = 1, every = 2, outBack = false): Checkpoint[] {
  const at = (i: number) => {
    let up = 0;
    for (let j = 1; j <= i; j++) up += Math.max(0, p.smooth[j] - p.smooth[j - 1]);
    return hhmm(toMins(start) + naismith(p.km[i], up, pace));
  };
  const out: Checkpoint[] = [{ label: "Start", km: 0, ele: Math.round(p.ele[0]), at: start }];
  const top = p.ele.indexOf(Math.max(...p.ele));
  let next = every;
  for (let i = 1; i < p.km.length - 1; i++) {
    if (i === top) out.push({ label: outBack ? "Summit, turn back" : "High point", km: p.km[i], ele: Math.round(p.ele[i]), at: at(i) });
    else if (p.km[i] >= next) {
      out.push({ label: `${Math.round(next)} km`, km: p.km[i], ele: Math.round(p.ele[i]), at: at(i) });
      next += every;
    }
    while (p.km[i] >= next) next += every;
  }
  const last = p.km.length - 1;
  out.push({ label: outBack ? "Back at the start" : "Finish", km: p.km[last], ele: Math.round(p.ele[last]), at: at(last) });
  return out.map((c) => ({ ...c, km: Math.round(c.km * 10) / 10 }));
}

/** Sunset (local clock time) for a date and place: NOAA's solar position equations. `offset` is minutes from UTC. */
export function sunset(lat: number, lon: number, isoDate: string, offset: number): string | undefined {
  const d = new Date(`${isoDate}T12:00:00Z`);
  const n = Math.floor((Number(d) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5);
  const g = ((2 * Math.PI) / 365) * (n - 1);
  const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const r = Math.PI / 180;
  const cosHa = Math.cos(90.833 * r) / (Math.cos(lat * r) * Math.cos(decl)) - Math.tan(lat * r) * Math.tan(decl);
  if (cosHa < -1 || cosHa > 1) return undefined; // midnight sun or polar night
  const ha = Math.acos(cosHa) / r;
  const utcMins = 720 - 4 * (lon - ha) - eqtime;
  return hhmm((((utcMins + offset) % 1440) + 1440) % 1440);
}

/** The values the three templates take. */
export function toValues(
  name: string,
  points: Pt[],
  meta: { date: string; walkDate: string; start: string; pace?: number; outBack?: boolean; buffer?: number; offset: number; walker?: string; contact?: string; emergency?: string; wearing?: string; car?: string; medical?: string; gear?: string; notes?: string; source?: string },
) {
  const one = profile(points);
  const p = meta.outBack ? outAndBack(one) : one;
  const pace = meta.pace ?? 1;
  const mins = naismith(p.distance, p.ascent, pace);
  const finish = toMins(meta.start) + mins;
  const alarm = finish + (meta.buffer ?? 120);
  const start = points[0];
  // About 120 points is plenty for a profile line on paper.
  const step = Math.max(1, Math.ceil(p.km.length / 120));
  return {
    route: name.slice(0, 60),
    walker: meta.walker?.trim().slice(0, 40) || undefined,
    contact: meta.contact?.trim().slice(0, 60) || undefined,
    emergency: meta.emergency?.trim().slice(0, 120) || undefined,
    wearing: meta.wearing?.trim().slice(0, 160) || undefined,
    car: meta.car?.trim().slice(0, 120) || undefined,
    medical: meta.medical?.trim().slice(0, 160) || undefined,
    gear: meta.gear?.trim().slice(0, 200) || undefined,
    notes: meta.notes?.trim().slice(0, 300) || undefined,
    date: meta.date,
    walkDate: meta.walkDate,
    start: meta.start,
    finish: hhmm(finish),
    alarm: hhmm(alarm),
    lateNight: alarm >= 24 * 60,
    sunset: sunset(start.lat, start.lon, meta.walkDate, meta.offset),
    duration: duration(mins),
    pace,
    outBack: !!meta.outBack,
    distance: Math.round(p.distance * 10) / 10,
    ascent: p.ascent,
    descent: p.descent,
    high: p.high,
    low: p.low,
    startLat: Math.round(start.lat * 1e5) / 1e5,
    startLon: Math.round(start.lon * 1e5) / 1e5,
    checkpoints: checkpoints(p, meta.start, pace, p.distance > 16 ? 4 : 2, meta.outBack).slice(0, 14),
    profile: p.km.map((_, i) => i).filter((i) => i % step === 0 || i === p.km.length - 1).map((i) => ({ km: Math.round(p.km[i] * 100) / 100, ele: Math.round(p.ele[i]) })),
    source: meta.source?.slice(0, 200),
  };
}
