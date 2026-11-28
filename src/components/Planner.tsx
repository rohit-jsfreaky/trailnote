"use client";

import NextLink from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, Download01, FileCheck02, Image01, Mail01, Upload01, XClose } from "@untitledui/icons";
import { parseGpx, toValues, type Pt } from "../../templates/_shared/trip.ts";
import { renderLocal } from "@/lib/render-local";
import { SAMPLE } from "@/lib/sample";
import { Logo } from "./Logo";

type Out = "dashboard" | "contact" | "profile";
const OUTS: Array<{ key: Out; label: string; icon: ReactNode; file: string }> = [
  { key: "dashboard", label: "Dashboard sheet", icon: <FileCheck02 size={16} />, file: "trip-plan.pdf" },
  { key: "contact", label: "Email", icon: <Mail01 size={16} />, file: "trip-plan-email.html" },
  { key: "profile", label: "Route card", icon: <Image01 size={16} />, file: "route-card.png" },
];
const PACES: Array<[number, string]> = [
  [1, "Naismith (fit, light pack)"],
  [1.15, "A bit slower"],
  [1.3, "Steady, with stops"],
  [1.5, "Slow, or a heavy pack"],
];
const today = () => new Date().toISOString().slice(0, 10);
const blank = { walker: "", contact: "", emergency: "", wearing: "", car: "", medical: "", gear: "", notes: "" };
/** Minutes ahead of UTC on that date, in this browser's time zone (where people plan their walks). */
const offsetOn = (iso: string) => -new Date(`${iso}T12:00:00`).getTimezoneOffset();

export function Planner() {
  const [route, setRoute] = useState<{ name: string; points: Pt[]; source: string } | null>(null);
  const [trip, setTrip] = useState({ walkDate: "", start: "08:30", pace: 1.15, outBack: false, buffer: 120 });
  const [people, setPeople] = useState(blank);
  const [sheet, setSheet] = useState<Out | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load(text: string, file: string, sample = false) {
    setError(null);
    try {
      const g = parseGpx(text);
      if (!g.points.some((p) => p.ele !== undefined)) throw new Error("This GPX has no heights (<ele>). Export it again with elevation, or use a route from a planning app that adds it.");
      setRoute({ name: g.name ?? file.replace(/\.gpx$/i, ""), points: g.points, source: sample ? SAMPLE.source : `Route: ${file}.` });
      const next = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
      setTrip(sample ? { walkDate: SAMPLE.walkDate, start: SAMPLE.start, pace: SAMPLE.pace, outBack: SAMPLE.outBack, buffer: SAMPLE.buffer } : { ...trip, walkDate: trip.walkDate || next });
      if (sample) setPeople({ walker: SAMPLE.walker, contact: SAMPLE.contact, emergency: SAMPLE.emergency, wearing: SAMPLE.wearing, car: SAMPLE.car, medical: SAMPLE.medical, gear: SAMPLE.gear, notes: SAMPLE.notes });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const values = useMemo(() => {
    if (!route || !trip.walkDate || !/^\d{2}:\d{2}$/.test(trip.start)) return null;
    const offset = route.source === SAMPLE.source ? SAMPLE.offset : offsetOn(trip.walkDate);
    return toValues(route.name, route.points, { ...trip, ...people, offset, date: today(), source: route.source });
  }, [route, trip, people]);

  if (!route) return <Start error={error} load={load} />;

  return (
    <div className="min-h-dvh flex flex-col bg-wash">
      <header className="h-14 shrink-0 bg-paper border-b border-line flex items-center gap-3 px-4 md:px-6">
        <NextLink href="/" className="flex items-center gap-2 cond text-[21px]" aria-label="Trailnote home">
          <Logo /> <span className="max-[420px]:hidden">Trailnote</span>
        </NextLink>
        <div className="flex-1" />
        <div className="flex gap-1.5">
          {OUTS.map((o) => (
            <button key={o.key} disabled={!values} className={`btn !py-1.5 max-lg:!px-2.5 ${o.key === "dashboard" ? "btn-forest" : "btn-line"}`} onClick={() => setSheet(o.key)} aria-label={o.label}>
              {o.icon} <span className="hidden lg:inline">{o.label}</span>
            </button>
          ))}
        </div>
        <button className="btn btn-line !py-1.5 max-sm:!px-2.5" onClick={() => setRoute(null)} aria-label="Another route">
          <ArrowLeft size={16} /> <span className="hidden sm:inline">Another route</span>
        </button>
      </header>

      <div className="flex-1 mx-auto w-full max-w-[1240px] px-4 md:px-6 py-6 grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        <main className="min-w-0 space-y-4">
          {values ? (
            <>
              <section className="bg-paper border border-line rounded-xl overflow-hidden">
                <div className="grid sm:grid-cols-[220px_1fr]">
                  <div className="bg-alarm text-white p-5">
                    <p className="label !text-white/80">If not back by</p>
                    <p className="cond text-[56px] leading-none mt-1">{values.alarm}</p>
                    <p className="text-[13px] text-white/80 mt-1">{values.lateNight ? "after midnight" : `expected back ${values.finish}`}</p>
                  </div>
                  <div className="p-5 md:p-6">
                    <h1 className="text-[26px] md:text-[32px] font-bold leading-tight">{values.route}</h1>
                    <p className="mt-1 text-[15px] text-ink-2">{`${values.outBack ? "Up and back" : "One way"} · ${values.distance} km · ${values.ascent} m of climbing · ${values.low}–${values.high} m`}</p>
                    <p className="mt-3 text-[14px] text-muted">{`${values.duration} walking from ${values.start}. Sunset ${values.sunset ?? "n/a"}${values.sunset && values.alarm > values.sunset && !values.lateNight ? ": the alarm time is after dark, so think about starting earlier." : "."}`}</p>
                  </div>
                </div>
              </section>
              <section className="bg-paper border border-line rounded-xl p-5">
                <ProfileView v={values} />
              </section>
              <section className="bg-paper border border-line rounded-xl overflow-hidden">
                <table className="w-full text-[14.5px]">
                  <thead>
                    <tr className="label text-left border-b border-line">
                      <th className="px-5 py-2.5 font-semibold">Checkpoint</th>
                      <th className="px-3 py-2.5 font-semibold text-right">km</th>
                      <th className="px-3 py-2.5 font-semibold text-right">Height</th>
                      <th className="px-5 py-2.5 font-semibold text-right">Expected</th>
                    </tr>
                  </thead>
                  <tbody>
                    {values.checkpoints.map((c, i) => (
                      <tr key={`${c.label}${c.km}`} className={i % 2 ? "bg-wash" : ""}>
                        <td className={`px-5 py-2 ${c.label.startsWith("Summit") ? "text-alarm font-bold" : ""}`}>{c.label}</td>
                        <td className="px-3 py-2 text-right">{c.km.toFixed(1)}</td>
                        <td className="px-3 py-2 text-right">{`${c.ele} m`}</td>
                        <td className="px-5 py-2 text-right font-bold">{c.at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          ) : (
            <p className="bg-paper border border-line rounded-xl p-5 text-[15px]">Pick the date and a start time.</p>
          )}
        </main>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <section className="bg-paper border border-line rounded-xl p-5 space-y-3">
            <p className="label">The walk</p>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[12.5px] font-semibold text-ink-2">Date</span>
                <input type="date" className="input mt-1 !py-1.5 !text-[14px]" value={trip.walkDate} onChange={(e) => setTrip({ ...trip, walkDate: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-[12.5px] font-semibold text-ink-2">Start</span>
                <input type="time" className="input mt-1 !py-1.5 !text-[14px]" value={trip.start} onChange={(e) => setTrip({ ...trip, start: e.target.value })} />
              </label>
            </div>
            <label className="block">
              <span className="text-[12.5px] font-semibold text-ink-2">Pace</span>
              <select className="input mt-1 !py-1.5 !text-[14px]" value={trip.pace} onChange={(e) => setTrip({ ...trip, pace: Number(e.target.value) })}>
                {PACES.map(([p, l]) => (
                  <option key={p} value={p}>{`${l} · ×${p}`}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 text-[14px]">
                <input type="checkbox" checked={trip.outBack} onChange={(e) => setTrip({ ...trip, outBack: e.target.checked })} /> Back the same way
              </label>
              <label className="block">
                <span className="sr-only">Alarm after</span>
                <select className="input !py-1.5 !text-[13.5px]" value={trip.buffer} onChange={(e) => setTrip({ ...trip, buffer: Number(e.target.value) })} aria-label="Raise the alarm after">
                  {[60, 90, 120, 180].map((b) => (
                    <option key={b} value={b}>{`Alarm ${b / 60} h late`}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>
          <section className="bg-paper border border-line rounded-xl p-5 space-y-2.5">
            <p className="label">For the people who&apos;d look for you</p>
            {(
              [
                ["walker", "Your name", 40],
                ["contact", "Person at home (name, phone)", 60],
                ["emergency", "Who they should call", 120],
                ["wearing", "What you're wearing", 160],
                ["car", "Car, plate, where it's parked", 120],
                ["medical", "Medical / allergies", 160],
                ["gear", "What you're carrying", 200],
                ["notes", "Notes", 300],
              ] as const
            ).map(([k, l, max]) => (
              <label key={k} className="block">
                <span className="text-[12.5px] font-semibold text-ink-2">{l}</span>
                <input className="input mt-1 !py-1.5 !text-[14px]" maxLength={max} value={people[k]} onChange={(e) => setPeople({ ...people, [k]: e.target.value })} />
              </label>
            ))}
          </section>
          <p className="text-[12.5px] text-muted px-1">Nothing leaves this tab. Times use Naismith&apos;s rule (5 km an hour, plus an hour per 600 m of climb) times your pace.</p>
        </aside>
      </div>

      {sheet && values ? <Sheet out={sheet} setOut={setSheet} values={values} onClose={() => setSheet(null)} /> : null}
    </div>
  );
}

function ProfileView({ v }: { v: ReturnType<typeof toValues> }) {
  const W = 1000;
  const H = 180;
  const max = v.profile.at(-1)!.km || 1;
  const lo = Math.min(...v.profile.map((p) => p.ele));
  const span = Math.max(1, (Math.max(...v.profile.map((p) => p.ele)) - lo) * 1.08);
  const pts = v.profile.map((p) => `${(p.km / max) * W},${H - ((p.ele - lo) / span) * (H - 4)}`).join(" ");
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`Elevation profile: ${v.low} m to ${v.high} m over ${v.distance} km`}>
        <polygon points={`0,${H} ${pts} ${W},${H}`} fill="var(--forest-soft)" stroke="var(--forest)" strokeWidth="2" />
        {v.checkpoints.slice(1, -1).map((c) => (
          <line key={c.label + c.km} x1={(c.km / max) * W} x2={(c.km / max) * W} y1={0} y2={H} stroke={c.label.startsWith("Summit") || c.label === "High point" ? "var(--alarm)" : "var(--line)"} />
        ))}
      </svg>
      <figcaption className="mt-1 flex justify-between text-[12px] text-muted">
        <span>0 km</span>
        <span>{`${v.distance} km`}</span>
      </figcaption>
    </figure>
  );
}

/* ---------- start ---------- */

function Start({ error, load }: { error: string | null; load: (text: string, file: string, sample?: boolean) => void }) {
  const [over, setOver] = useState(false);
  const file = async (f?: File) => f && load(await f.text(), f.name);
  return (
    <div className="min-h-dvh grid place-items-center p-4 md:p-8 bg-wash">
      <div className="w-full max-w-[600px] bg-paper border border-line rounded-2xl overflow-hidden shadow-[0_30px_60px_-34px_rgb(20_35_27/0.35)]">
        <div className="p-6 md:p-8 border-b border-line">
          <NextLink href="/" className="flex items-center gap-2 cond text-[21px]">
            <Logo /> Trailnote
          </NextLink>
          <h1 className="mt-6 text-[30px] md:text-[36px] font-bold leading-[1.1]">Where are you walking?</h1>
          <p className="mt-2 text-[15.5px] text-muted leading-relaxed">Drop in the route as a GPX file, exported from the app you planned it in (OS Maps, AllTrails, Komoot, Gaia, Strava, Footpath…). It needs heights.</p>
        </div>
        <div className="p-6 md:p-8 space-y-4">
          <label
            onDragOver={(e) => (e.preventDefault(), setOver(true))}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => (e.preventDefault(), setOver(false), file(e.dataTransfer.files[0]))}
            className={`flex flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-7 text-center cursor-pointer ${over ? "border-forest bg-forest-soft" : "border-rule hover:border-ink"}`}
          >
            <Upload01 size={22} className="text-muted" />
            <span className="font-semibold text-[15px]">Drop the .gpx here, or choose it</span>
            <span className="text-[13px] text-muted">Read in this tab. Nothing is uploaded.</span>
            <input type="file" accept=".gpx,application/gpx+xml" className="sr-only" onChange={(e) => file(e.target.files?.[0])} />
          </label>
          <button className="btn btn-line" onClick={async () => load(await (await fetch("/samples/ben-nevis.gpx")).text(), "ben-nevis.gpx", true)}>
            Sample: Ben Nevis by the Mountain Path
          </button>
          {error ? (
            <p className="text-[13.5px] text-alarm flex gap-2">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" /> {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ---------- outputs ---------- */

function Sheet({ out, setOut, values, onClose }: { out: Out; setOut: (o: Out) => void; values: ReturnType<typeof toValues>; onClose: () => void }) {
  const [view, setView] = useState<{ url?: string; html?: string; issues?: string[] } | null>(null);
  const key = JSON.stringify(values);
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      const res = await renderLocal({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ output: out, values }) });
      const type = res.headers.get("Content-Type") ?? "";
      const next = type.includes("json")
        ? await res.json().then((j) => (res.ok ? { html: j.html as string } : { issues: (j.diagnostics ?? [{ message: j.error }]).map((d: { message: string; path?: string }) => `${d.path ? `${d.path.replace(/^values\./, "")}: ` : ""}${d.message}`) }))
        : { url: URL.createObjectURL(await res.blob()) };
      if (!alive) return;
      setView((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return next;
      });
    }, 150);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [out, key]);

  function download() {
    if (!view || view.issues) return;
    const a = document.createElement("a");
    a.href = view.url ?? URL.createObjectURL(new Blob([view.html ?? ""], { type: "text/html" }));
    a.download = `${values.route.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${OUTS.find((o) => o.key === out)!.file}`;
    a.click();
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/35" onClick={onClose}>
      <div className="w-full md:w-[min(1040px,94vw)] h-full bg-paper flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="h-14 shrink-0 border-b border-line flex items-center gap-1 sm:gap-2 px-3 sm:px-5">
          {OUTS.map((o) => (
            <button key={o.key} onClick={() => o.key !== out && (setOut(o.key), setView(null))} className={`px-2 sm:px-3 py-1.5 rounded-lg text-[13px] sm:text-[14px] font-semibold ${out === o.key ? "bg-forest text-white" : "text-muted hover:text-ink"}`}>
              {o.label}
            </button>
          ))}
          <div className="flex-1" />
          <button className="btn btn-forest" onClick={download} disabled={!view || !!view.issues} aria-label="Download">
            <Download01 size={16} /> <span className="hidden sm:inline">Download</span>
          </button>
          <button className="text-muted hover:text-ink ml-1" onClick={onClose} aria-label="Close">
            <XClose size={20} />
          </button>
        </div>
        <div className="flex-1 min-h-0 bg-wash flex">
          {view?.issues ? (
            <div className="m-6 rounded-lg bg-alarm-soft p-4 space-y-1 self-start">
              <p className="font-semibold text-alarm text-[14px]">The template refused these values</p>
              {view.issues.map((m) => (
                <p key={m} className="text-[13px]">
                  {m}
                </p>
              ))}
            </div>
          ) : view?.url && out === "dashboard" ? (
            <iframe title="Dashboard sheet" src={view.url} className="flex-1" />
          ) : view?.url ? (
            <div className="flex-1 grid place-items-center p-6 overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={view.url} alt="Route card" className="max-h-full max-w-full border border-line rounded-lg shadow-lg" />
            </div>
          ) : view?.html ? (
            <iframe title="Trip plan email" srcDoc={view.html} className="flex-1 bg-white" />
          ) : (
            <p className="m-auto text-[14px] text-muted">Rendering with Hyper Elements…</p>
          )}
        </div>
      </div>
    </div>
  );
}
