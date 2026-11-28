/**
 * What every Trailnote template shares: the fields (the route, the timings and the people to call), a trail-map look
 * (forest green, alarm red) and the elevation profile, drawn as an Svg polygon with the checkpoints marked, the same
 * in the PDF and the image.
 */
import { Line, Polygon, Svg, defineTheme, prop } from "@hyper-elements/react";
import sample from "./example.ts";

const clock = (label: string, required = false) => prop.text({ label, required, pattern: "^\\d{2}:\\d{2}$" });

export const fields = {
  route: prop.text({ label: "Route", required: true, maxLength: 60 }),
  walker: prop.text({ label: "Walker", maxLength: 40 }),
  contact: prop.text({ label: "Emergency contact", maxLength: 60 }),
  emergency: prop.text({ label: "Who to call, and how", maxLength: 120 }),
  wearing: prop.text({ label: "Wearing", maxLength: 160 }),
  car: prop.text({ label: "Car and where it's parked", maxLength: 120 }),
  medical: prop.text({ label: "Medical", maxLength: 160 }),
  gear: prop.text({ label: "Carrying", maxLength: 200 }),
  notes: prop.text({ label: "Notes", maxLength: 300 }),
  date: prop.date({ label: "Made on", required: true }),
  walkDate: prop.date({ label: "Walk date", required: true }),
  start: clock("Start", true),
  finish: clock("Expected back", true),
  alarm: clock("Raise the alarm at", true),
  lateNight: prop.boolean({ label: "Alarm after midnight" }),
  sunset: clock("Sunset"),
  duration: prop.text({ label: "Walking time", required: true, maxLength: 12 }),
  pace: prop.number({ label: "Pace (× Naismith)", required: true, min: 0.5, max: 3 }),
  outBack: prop.boolean({ label: "Out and back" }),
  distance: prop.number({ label: "Distance (km)", required: true, min: 0 }),
  ascent: prop.number({ label: "Ascent (m)", required: true, min: 0, integer: true }),
  descent: prop.number({ label: "Descent (m)", required: true, min: 0, integer: true }),
  high: prop.number({ label: "Highest point (m)", required: true, integer: true }),
  low: prop.number({ label: "Lowest point (m)", required: true, integer: true }),
  startLat: prop.number({ label: "Start latitude", required: true, min: -90, max: 90 }),
  startLon: prop.number({ label: "Start longitude", required: true, min: -180, max: 180 }),
  checkpoints: prop.list(prop.object({ label: prop.text({ label: "Checkpoint", required: true, maxLength: 30 }), km: prop.number({ label: "km", required: true, min: 0 }), ele: prop.number({ label: "Height (m)", required: true, integer: true }), at: clock("Time", true) }, { label: "Checkpoint" }), { label: "Checkpoints", required: true, min: 2, max: 14 }),
  profile: prop.list(prop.object({ km: prop.number({ label: "km", required: true, min: 0 }), ele: prop.number({ label: "Height (m)", required: true, integer: true }) }, { label: "Point" }), { label: "Elevation profile", required: true, min: 2, max: 200 }),
  source: prop.text({ label: "Data", maxLength: 200 }),
};

export type Checkpoint = { label: string; km: number; ele: number; at: string };
export type Values = {
  route: string; walker?: string; contact?: string; emergency?: string; wearing?: string; car?: string; medical?: string; gear?: string; notes?: string;
  date: string; walkDate: string; start: string; finish: string; alarm: string; lateNight?: boolean; sunset?: string; duration: string; pace: number; outBack?: boolean;
  distance: number; ascent: number; descent: number; high: number; low: number; startLat: number; startLon: number; checkpoints: Checkpoint[]; profile: Array<{ km: number; ele: number }>; source?: string;
};

/** The sample: Ben Nevis by the Mountain Path, up and back. */
export const example = sample as unknown as Values;

/* ---------- look: a trail map ---------- */

export const INK = "#14231B";
export const INK2 = "#3A4A40";
export const MUTED = "#56655B";
export const LINE = "#D6E0D9";
export const WASH = "#F1F5F2";
export const PAPER = "#FFFFFF";
export const FOREST = "#2F6B45";
export const FOREST_SOFT = "#DCEBE1";
export const ALARM = "#C0262D";
export const ALARM_SOFT = "#FBE7E8";

export const SANS = "'Fira Sans', 'Helvetica Neue', Arial, sans-serif";
export const COND = "'Fira Sans Extra Condensed', 'Fira Sans', 'Arial Narrow', sans-serif";

export const FONT_FILES = [
  { family: "Fira Sans", src: "../fonts/FiraSans-Regular.ttf", weight: 400 },
  { family: "Fira Sans", src: "../fonts/FiraSans-SemiBold.ttf", weight: 600 },
  { family: "Fira Sans", src: "../fonts/FiraSans-Bold.ttf", weight: 700 },
  { family: "Fira Sans Extra Condensed", src: "../fonts/FiraSansExtraCondensed-Bold.ttf", weight: 700 },
];
// The email loads Fira Sans from a CDN (Fontsource, OFL); clients that block web fonts fall back to Helvetica/Arial.
const CDN = "https://cdn.jsdelivr.net/npm/@fontsource";
export const FONT_URLS = [
  { family: "Fira Sans", src: `${CDN}/fira-sans@5.2.7/files/fira-sans-latin-400-normal.woff2`, weight: 400 },
  { family: "Fira Sans", src: `${CDN}/fira-sans@5.2.7/files/fira-sans-latin-700-normal.woff2`, weight: 700 },
];

export const theme = defineTheme({
  colors: { background: WASH, foreground: INK, primary: FOREST, primaryForeground: PAPER, muted: MUTED, border: LINE, paper: PAPER },
  fonts: { body: SANS, heading: SANS },
  fontSizes: { body: 16 },
  lineHeights: { body: 1.5 },
  elements: { Heading: { fontWeight: 700, letterSpacing: -0.2, lineHeight: 1.15, by: { level: { 1: { fontSize: 27, mobile: { fontSize: 23 } }, 2: { fontSize: 19 } } } } },
  styles: {
    label: { fontFamily: SANS, fontWeight: 600, fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase", color: MUTED },
    card: { backgroundColor: PAPER, padding: 26, gap: 16, border: `1px solid ${LINE}` },
  },
});

export const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The elevation profile: a filled polygon, a line per checkpoint. Heights from the lowest point, with 8% headroom. */
export function Profile({ v, width, height }: { v: Values; width: number; height: number }) {
  const maxKm = v.profile.at(-1)!.km || 1;
  const lo = Math.min(...v.profile.map((p) => p.ele));
  const hi = Math.max(...v.profile.map((p) => p.ele));
  const span = Math.max(1, (hi - lo) * 1.08);
  const x = (km: number) => Math.round((km / maxKm) * (width - 2) * 10) / 10 + 1;
  const y = (ele: number) => Math.round((height - ((ele - lo) / span) * (height - 4)) * 10) / 10;
  const area = [`1,${height}`, ...v.profile.map((p) => `${x(p.km)},${y(p.ele)}`), `${x(maxKm)},${height}`].join(" ");
  return (
    <Svg width={width} height={height} title={`Elevation profile of ${v.route}: ${v.low} m to ${v.high} m over ${v.distance} km`}>
      <Polygon points={area} style={{ fill: FOREST_SOFT, stroke: FOREST, strokeWidth: 1.5 }} />
      {v.checkpoints.slice(1, -1).map((c) => (
        <Line key={c.label + c.km} x1={x(c.km)} y1={0} x2={x(c.km)} y2={height} style={{ stroke: c.label.startsWith("Summit") || c.label === "High point" ? ALARM : LINE, strokeWidth: 1 }} />
      ))}
    </Svg>
  );
}
