# Trailnote

**The trip plan you leave behind.** Drop in your walk's route as GPX. Trailnote works out the distance, the climb,
where you should be and when (Naismith's rule, at your pace), the sunset, and the time to raise the alarm. Then it
makes:

- a dashboard sheet (PDF, A4) to leave on the car dashboard at the trailhead: the alarm time and who to call on top,
  then the route, the elevation profile, checkpoints with times, what you're wearing and carrying, your car, allergies
- an email for the person at home: when to act, how, and the same details
- a route card (PNG, 1200 × 630) with the profile and the numbers, for the group

Built with [Hyper Elements](https://github.com/hyper-elements/hyper-elements) for the Hyper Elements Template Challenge.

**Live:** https://trailnote.rohitkashyapmrt.workers.dev

![Trailnote planning Ben Nevis: if not back by 17:27, the profile and the checkpoints](media/plan.png)

## Why this exists

"Tell someone where you're going and when you'll be back" is the first rule of walking in the hills, and experienced
walkers do it carefully. On r/wmnf, "Who do you leave itinerary with?" ([1045sj8](https://www.reddit.com/r/wmnf/comments/1045sj8/)):
"I email her the itinerary, what I'm wearing, my car's description and plate number, and my drug allergies in
advance", and "With my partner and on the dashboard of my car at the trailhead. To help SAR if need be." On
r/CampingandHiking ([1s8fqf9](https://www.reddit.com/r/CampingandHiking/comments/1s8fqf9/)): "tell your family and
friends where u r going for hiking and when u will return."

Everyone writes that plan by hand, every time. The route already exists as a GPX file in the app it was planned in.

**A real example.** Ben Nevis by the Mountain Path, up and back, Saturday 15 May 2027, starting 08:30 at a steady pace
with stops (Naismith × 1.3):

| | |
|---|---|
| Distance, climb | 15.1 km, 1391 m (18 m → 1333 m) |
| Walking time | 6 h 57: summit 13:17, back 15:27 |
| Sunset | 21:28 |
| Raise the alarm | 17:27 (2 hours late): call 999 and ask for Police, then Mountain Rescue (Scottish Mountain Rescue's advice) |

| Dashboard sheet | Email | Route card |
|---|---|---|
| ![Dashboard sheet](media/dashboard.png) | ![Email](media/contact.png) | ![Route card](media/profile.png) |

The landing page (7 sections with an FAQ): [media/landing.png](media/landing.png). On a phone:
[media/mobile.png](media/mobile.png) and [media/mobile-plan.png](media/mobile-plan.png). The sample sheet:
[public/landing/trip-plan.pdf](public/landing/trip-plan.pdf).

## How it works

| Step | What happens |
|---|---|
| **Read the GPX** | `templates/_shared/trip.ts` reads track points (`trkpt`) or route points (`rtept`) with their `<ele>` heights, and the route's name. A file without heights is refused with how to fix it. |
| **Profile** | Distance by the haversine formula; climb and descent on heights smoothed over 5 points, so GPS noise doesn't add up; "back the same way" mirrors the route. |
| **Timings** | Naismith's rule (an hour per 5 km plus an hour per 600 m of climb) times the chosen pace (×1 to ×1.5). Checkpoints every 2 km (4 km past 16 km) plus the summit or high point, each with an expected time. |
| **Alarm and sunset** | The alarm is the expected finish plus the allowance you choose (1 to 3 hours). Sunset is calculated for the start point and the date (NOAA's solar equations), and the dashboard warns when the alarm falls after dark. |
| **Send** | Preview and download the sheet, the email and the card. Nothing leaves the browser. |

## How Hyper Elements is used

The three outputs are **Hyper Elements templates** in `templates/`. The app renders them in the browser
(`src/lib/render-route.ts`, so the site runs on Cloudflare as static files), and the CLI renders the same files.

- **Typed fields with rules:** every clock time must look like `17:27`, the pace is between 0.5 and 3, 2 to 14
  checkpoints, 2 to 200 profile points. Values outside the rules stop the render with the field and the reason.
- **The elevation profile is Hyper Elements `Svg` + `Polygon` + `Line`:** the filled profile with a line per
  checkpoint, the summit in red; one component draws it in the PDF and the PNG.
- **`<Document>` + `renderPdf()`** for the A4 dashboard sheet in Fira Sans: the alarm block on top, the route, the
  profile, the checkpoint table and the personal details.
- **`<Email>`** for the person at home, with lint (`lang`, `contrast`, `link-text`), the email client checks and
  preview text required ("If Priya's not back by 17:27: call 999…").
- **`<Canvas>` + `renderImage()`** for the 1200 × 630 route card, with `image/overflow`, `image/glyph` and
  `image/fit` required.
- **Values files + CLI:** `npm run sheets` turns `docs/sample.json` into values files with `hyper-elements design
  new`, then renders all three with `hyper-elements render`.

## Run it

Needs Node 22.6+.

```bash
npm install
npm run dev            # http://localhost:3000 (landing) and /plan (the dashboard)
```

```bash
npm test               # GPX parsing, Naismith, out-and-back, sunset, the Ben Nevis sample (5 tests)
npm run check          # check the three templates with their example
npm run sheets         # docs/sample.json → renders/docs/ (dashboard PDF, email, card PNG)
npm run sample         # rebuild docs/sample.json from public/samples/ben-nevis.gpx
npm run preview:email  # the email as each email client draws it
npm run build && npx wrangler dev   # the static site, served the way Cloudflare does
```

## Sample data

`public/samples/ben-nevis.gpx` was built by `scripts/make-gpx.ts` on 28 November 2026: the Ben Nevis Mountain Path as
mapped in OpenStreetMap (relation 4004229, © OpenStreetMap contributors, ODbL 1.0), read through Waymarked Trails, thinned
to a point every 25 m, with heights from Open-Meteo's elevation API (Copernicus DEM GLO-90, CC BY 4.0). Priya, Tom, the
phone number (in Ofcom's range reserved for drama) and the car plate are made up. The emergency advice is Scottish
Mountain Rescue's ("In an emergency call 999 and ask for Police then Mountain Rescue"). Times are estimates; Trailnote
is not a substitute for a map, a compass and the skills to use them.

## License

MIT for the code. Fonts: Fira Sans and Fira Sans Extra Condensed, SIL Open Font License 1.1.
