import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AlarmClock, ArrowRight, ArrowUpRight, Car01, FileCheck02, Image01, Mail01, Route, Users01 } from "@untitledui/icons";
import { Logo } from "@/components/Logo";

const WRAP = "mx-auto max-w-[1200px] px-6";

export default function Home() {
  return (
    <div className="bg-paper text-ink">
      <Nav />
      <Hero />
      <Why />
      <Example />
      <Sheet />
      <How />
      <Outputs />
      <Faq />
      <Close />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-line">
      <div className={`${WRAP} h-16 flex items-center gap-4 md:gap-8`}>
        <Link href="/" className="flex items-center gap-2 cond text-[23px]">
          <Logo /> Trailnote
        </Link>
        <nav className="hidden md:flex gap-6 text-[15px] text-muted">
          <a href="#why" className="hover:text-ink">Why</a>
          <a href="#example" className="hover:text-ink">Example</a>
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#outputs" className="hover:text-ink">What you get</a>
          <a href="#faq" className="hover:text-ink">FAQ</a>
        </nav>
        <div className="flex-1" />
        <Link href="/plan" className="btn btn-forest">
          <span className="hidden sm:inline">Plan a walk</span>
          <span className="sm:hidden">Start</span> <ArrowRight size={16} />
        </Link>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="border-b border-line">
      <div className={`${WRAP} pt-16 md:pt-24 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center`}>
        <div>
          <p className="label">For hillwalkers, hikers and the people who wait for them</p>
          <h1 className="mt-5 text-[46px] md:text-[76px] font-bold leading-[1.0] tracking-[-0.025em]">The trip plan you leave behind.</h1>
          <p className="mt-6 text-[19px] leading-relaxed text-ink-2 max-w-[560px]">
            Drop in your route&apos;s GPX. Trailnote works out the distance, the climb, where you should be and when, and the time to raise the alarm. Then it makes the sheet for your car dashboard, the email for the person at home, and a route card for the group.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/plan" className="btn btn-forest !px-5 !py-3 !text-[16px]">
              Plan a walk <ArrowRight size={17} />
            </Link>
            <a href="/landing/trip-plan.pdf" className="btn btn-line !px-5 !py-3 !text-[16px]">
              Sample dashboard sheet (PDF)
            </a>
          </div>
        </div>
        <figure className="border-2 border-alarm rounded-xl overflow-hidden" aria-label="The top of the sample dashboard sheet">
          <div className="grid grid-cols-[170px_1fr]">
            <div className="bg-alarm text-white p-5">
              <p className="label !text-white/80">If not back by</p>
              <p className="cond text-[54px] leading-none mt-1">17:27</p>
              <p className="text-[13px] text-white/80 mt-1">Sat 15 May</p>
            </div>
            <div className="bg-alarm-soft p-5">
              <p className="font-bold text-alarm text-[16px] leading-snug">Call 999 and ask for Police, then Mountain Rescue.</p>
              <p className="mt-2 text-[14px]">Then tell: Tom (brother), 07700 900123</p>
              <p className="mt-2 text-[13px] text-ink-2">Ben Nevis by the Mountain Path · 15.1 km · 1391 m of climbing · expected back 15:27</p>
            </div>
          </div>
        </figure>
      </div>
      <div className={`${WRAP} mt-14`}>
        <figure className="rounded-t-xl border border-b-0 border-rule bg-wash p-2.5 pb-0">
          <Image src="/landing/plan.png" alt="Trailnote planning Ben Nevis: the alarm time, the elevation profile and checkpoints with times" width={1440} height={900} priority className="w-full h-auto rounded-t-lg border border-b-0 border-line" />
        </figure>
      </div>
    </section>
  );
}

const QUOTES = [
  { q: "I email her the itinerary, what I'm wearing, my car's description and plate number, and my drug allergies in advance.", who: "A solo hiker, on who they leave their plan with", href: "https://www.reddit.com/r/wmnf/comments/1045sj8/", when: "r/wmnf" },
  { q: "With my partner and on the dashboard of my car at the trailhead. To help SAR if need be.", who: "Same thread: where the itinerary goes", href: "https://www.reddit.com/r/wmnf/comments/1045sj8/", when: "r/wmnf" },
  { q: "Don't forget to tell your family and friends where u r going for hiking and when u will return.", who: "Advice to a first-time solo backpacker", href: "https://www.reddit.com/r/CampingandHiking/comments/1s8fqf9/", when: "r/CampingandHiking" },
];

function Why() {
  return (
    <section id="why" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="01" eyebrow="Why" title="Everyone says leave a plan. Nobody hands you one.">
          Experienced walkers already do it: a note on the dashboard, an email to someone at home. It takes the route, the timings, the clothes, the car, the allergies and a time to act, all things you know but have to write out by hand every time.
        </Head>
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {QUOTES.map((x) => (
            <blockquote key={x.q} className="bg-paper border border-line rounded-xl p-6 flex flex-col">
              <p className="text-[17.5px] leading-snug font-semibold flex-1">&ldquo;{x.q}&rdquo;</p>
              <footer className="mt-5 text-[14px] text-muted">
                {x.who}.{" "}
                <a className="underline underline-offset-2 hover:text-ink" href={x.href}>
                  {x.when}
                </a>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

const CHECKS: Array<[string, string, string]> = [
  ["08:30", "Start", "foot of the Mountain Path, 18 m"],
  ["10:57", "4 km", "648 m"],
  ["13:17", "Summit, turn back", "1333 m"],
  ["15:27", "Back at the start", "expected"],
  ["17:27", "Raise the alarm", "2 hours late"],
];

function Example() {
  return (
    <section id="example" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid lg:grid-cols-[1fr_1fr] gap-12 items-start`}>
        <div>
          <Head n="02" eyebrow="A real route" title="Ben Nevis by the Mountain Path, up and back.">
            The route as mapped in OpenStreetMap, heights from the Copernicus elevation model: 15.1 km and 1391 m of climbing. At a steady pace with stops, Naismith&apos;s rule says 6 h 57. Start at 08:30, back by 15:27, and if there&apos;s no word by 17:27, the person at home calls 999.
          </Head>
        </div>
        <ol className="border-l-2 border-forest pl-6 space-y-5">
          {CHECKS.map(([t, l, d]) => (
            <li key={l}>
              <p className={`cond text-[30px] leading-none ${l === "Raise the alarm" ? "text-alarm" : ""}`}>{t}</p>
              <p className="mt-1 font-semibold text-[16px]">{l}</p>
              <p className="text-[14px] text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const SHEET: Array<[ReactNode, string, string]> = [
  [<AlarmClock key="a" size={20} />, "When to act, and how", "The time to raise the alarm, set by how late you allow, and who to call: the local advice, in your words."],
  [<Route key="r" size={20} />, "Where you'll be", "The route, the elevation profile and checkpoints every 2 km with expected times, plus the summit or high point."],
  [<Users01 key="u" size={20} />, "Who you are", "What you're wearing and carrying, allergies and conditions: what a search team asks first."],
  [<Car01 key="c" size={20} />, "Your car", "Make, colour, plate and where it's parked, so the car at the trailhead can be matched to you."],
];

function Sheet() {
  return (
    <section className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="03" eyebrow="What goes on it" title="What a rescue team asks, already written down." />
        <div className="mt-12 grid sm:grid-cols-2 gap-4">
          {SHEET.map(([icon, t, d]) => (
            <div key={t} className="bg-paper border border-line rounded-xl p-6 flex gap-4">
              <span className="grid place-items-center size-11 shrink-0 rounded-lg bg-forest-soft text-forest">{icon}</span>
              <div>
                <h3 className="font-bold text-[19px]">{t}</h3>
                <p className="mt-1.5 text-[15.5px] text-ink-2 leading-relaxed">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function How() {
  const steps = [
    ["Drop in the GPX", "From whatever app you planned the route in. It's read in your browser."],
    ["Set the day", "Date, start time, your pace, and whether you come back the same way."],
    ["Add the details", "The person at home, what you're wearing, your car, allergies, gear."],
    ["Leave it behind", "Print the sheet for the dashboard, send the email, share the card."],
  ];
  return (
    <section id="how" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="04" eyebrow="How it works" title="A route in. A plan someone can act on." />
        <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-t-4 border-forest pt-5">
              <span className="cond text-[40px] leading-none text-forest">{i + 1}</span>
              <h3 className="mt-2 font-bold text-[19px]">{t}</h3>
              <p className="mt-2 text-[15.5px] text-ink-2 leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Outputs() {
  return (
    <section id="outputs" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="05" eyebrow="What you get" title="The sheet, the email, the card.">
          Three Hyper Elements templates, rendered in your browser or from the command line.
        </Head>
        <div className="mt-12 grid md:grid-cols-12 gap-4">
          <Tile className="md:col-span-6 md:row-span-2" icon={<FileCheck02 size={17} />} name="The dashboard sheet" note="A4 PDF · the alarm time on top, then everything a search team needs">
            <Image src="/landing/dashboard.png" alt="Dashboard sheet for Ben Nevis: if not back by 17:27, call 999" width={1241} height={1754} className="w-full h-auto rounded-lg border border-line" />
          </Tile>
          <Tile className="md:col-span-6" icon={<Mail01 size={17} />} name="The email" note="For the person at home: when to act, how, and the details">
            <div className="h-[330px] overflow-hidden rounded-lg border border-line bg-wash">
              <Image src="/landing/contact.png" alt="Email: trip plan for Ben Nevis Mountain Path, if there's no word by 17:27" width={760} height={1000} className="w-full h-auto" />
            </div>
          </Tile>
          <Tile className="md:col-span-6" icon={<Image01 size={17} />} name="The route card" note="1200 × 630 PNG · the profile and the numbers, for the group">
            <Image src="/landing/profile.png" alt="Route card: Ben Nevis Mountain Path, 15.1 km, 1391 m of climbing" width={1200} height={630} className="w-full h-auto rounded-lg border border-line" />
          </Tile>
        </div>
      </div>
    </section>
  );
}

function Tile({ className = "", icon, name, note, children }: { className?: string; icon: ReactNode; name: string; note: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 bg-paper border border-line rounded-2xl p-5 md:p-6 flex flex-col gap-5 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="grid place-items-center size-10 rounded-lg bg-forest text-white">{icon}</span>
        <div>
          <p className="font-bold text-[18px] leading-tight">{name}</p>
          <p className="text-[13px] text-muted">{note}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

const FAQ = [
  ["How are the times worked out?", "Naismith's rule: an hour for every 5 km, plus an hour for every 600 m of climbing, times the pace you choose. It's optimistic for most people with stops and a pack, so the steadier paces add 15 to 50%."],
  ["Who should the person at home call?", "Whatever the local advice is, and you write it in. In Scotland, Scottish Mountain Rescue says: call 999 and ask for Police, then Mountain Rescue. In the US, call 911."],
  ["My GPX has no heights.", "Trailnote needs the <ele> heights to work out the climb. Most planning apps include them when you export; if yours doesn't, export the route again with elevation."],
  ["Does it track me?", "No. It's a plan, not a tracker. Nothing leaves your browser; the sheet and the email are what you hand over."],
  ["What's the sunset time for?", "If the alarm time is after dark, you'll see it, and it's worth starting earlier: searching at night is slower and harder."],
  ["Can I use it for a long walk?", "Yes. Checkpoints go every 2 km (every 4 km past 16 km), plus the high point."],
] as const;

function Faq() {
  return (
    <section id="faq" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid md:grid-cols-[360px_1fr] gap-12`}>
        <div className="md:sticky md:top-28 self-start">
          <Head n="06" eyebrow="FAQ" title="Before you set off." />
        </div>
        <div className="border-t-2 border-ink">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-semibold text-[18px]">
                {q}
                <span className="grid place-items-center size-8 shrink-0 rounded-lg bg-forest text-white text-[18px] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] text-ink-2 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Close() {
  return (
    <>
      <section className="bg-forest text-white">
        <div className={`${WRAP} py-16 md:py-20 grid md:grid-cols-[1fr_auto] gap-8 items-end`}>
          <div>
            <p className="label !text-white/70">07 · Before you go</p>
            <h2 className="mt-3 text-[40px] md:text-[64px] font-bold leading-[1.0] tracking-[-0.02em] max-w-[760px]">Leave the plan. Then enjoy the walk.</h2>
          </div>
          <Link href="/plan" className="btn bg-white text-ink hover:bg-white/90 !px-6 !py-3.5 !text-[16px]">
            Plan a walk <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <footer className={`${WRAP} py-10 flex flex-col md:flex-row gap-3 justify-between text-[13.5px] text-muted`}>
        <span className="flex items-center gap-2 cond text-[21px] text-ink">
          <Logo size={22} /> Trailnote
        </span>
        <p className="max-w-[720px] md:text-right">
          Built with{" "}
          <a className="underline underline-offset-2 hover:text-ink inline-flex items-center gap-0.5" href="https://github.com/hyper-elements/hyper-elements">
            Hyper Elements <ArrowUpRight size={12} />
          </a>
          . Sample route © OpenStreetMap contributors (ODbL); heights from Open-Meteo (Copernicus DEM). Priya and Tom are made up. Not a substitute for a map, a compass and the skills to use them.
        </p>
      </footer>
    </>
  );
}

function Head({ n, eyebrow, title, children }: { n: string; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-[820px]">
      <p className="label">
        <span className="text-forest">{n}</span> · {eyebrow}
      </p>
      <h2 className="mt-4 text-[38px] md:text-[56px] font-bold leading-[1.04] tracking-[-0.02em]">{title}</h2>
      {children ? <p className="mt-5 text-[18px] leading-relaxed text-ink-2">{children}</p> : null}
    </div>
  );
}
