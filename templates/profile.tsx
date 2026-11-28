/**
 * The profile card: a 1200 × 630 image of the route's elevation profile with the key numbers, for the group chat or
 * the club's walk listing.
 */
import { Canvas, Column, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { COND, FONT_FILES, FOREST, INK, INK2, MUTED, PAPER, Profile, SANS, WASH, example, fields, longDate, type Values } from "./_shared/doc.tsx";

const W = 1200;
const H = 630;
const PAD = 64;
const IN = W - 2 * PAD;

export default template({
  id: "trailnote.Profile",
  version: "1.0.0",
  label: "Route profile card (image)",
  guidance: "Share the route with the group: the profile, the distance, the climb, the start and finish times.",
  root: "Canvas",
  formats: { card: { width: W, height: H, scale: 1 } },
  fields,
  rules: { require: { core: ["image/overflow", "image/glyph", "image/fit"] } },
  example,
  render(input) {
    const v = input as unknown as Values;
    const stats: Array<[string, string]> = [
      [`${v.distance} km`, v.outBack ? "there and back" : "one way"],
      [`${v.ascent} m`, "of climbing"],
      [`${v.high} m`, "highest point"],
      [`${v.start}–${v.finish}`, `about ${v.duration}`],
    ];
    return (
      <Canvas width={W} height={H} fonts={FONT_FILES} style={{ backgroundColor: PAPER, fontFamily: SANS, color: INK, padding: [52, PAD, 0], gap: 18 }}>
        <Row style={{ width: IN, alignItems: "center" }}>
          <Text style={{ width: IN - 380, fontWeight: 600, fontSize: 20, letterSpacing: 2, color: FOREST }}>TRAILNOTE · ROUTE</Text>
          <Text style={{ width: 380, fontSize: 20, color: MUTED, textAlign: "right" }}>{longDate(v.walkDate)}</Text>
        </Row>
        <Text fit={{ sizes: [56, 48, 42, 36], maxLines: 1 }} style={{ width: IN, fontFamily: COND, fontWeight: 700, lineHeight: 1.05 }}>
          {v.route}
        </Text>
        <Row style={{ width: IN, gap: 14 }}>
          {stats.map(([n, l]) => (
            <Column key={l} style={{ width: (IN - 42) / 4, padding: [10, 14], backgroundColor: WASH, gap: 2 }}>
              <Text fit={{ sizes: [34, 30, 26], maxLines: 1 }} style={{ width: (IN - 42) / 4 - 28, fontFamily: COND, fontWeight: 700, color: INK }}>
                {n}
              </Text>
              <Text style={{ width: (IN - 42) / 4 - 28, fontSize: 17, color: INK2 }}>{l}</Text>
            </Column>
          ))}
        </Row>
        <Profile v={v} width={IN} height={230} />
      </Canvas>
    );
  },
});
