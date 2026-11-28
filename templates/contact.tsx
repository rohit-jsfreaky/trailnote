/**
 * The contact email: to the person at home. The time to raise the alarm and how, then where and when, what the
 * walker is wearing and driving, and the checkpoints, so they can tell a rescue team without searching their phone.
 */
import { Column, Email, Heading, Row, Section, Text } from "@hyper-elements/react";
import { lint } from "@hyper-elements/lint";
import { template } from "@hyper-elements/react/template";
import { ALARM, ALARM_SOFT, FONT_URLS, FOREST, INK, INK2, LINE, MUTED, WASH, example, fields, longDate, theme, type Values } from "./_shared/doc.tsx";

const label = { fontWeight: 600, fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase", color: MUTED } as const;

export default template({
  id: "trailnote.Contact",
  version: "1.0.0",
  label: "Trip plan for the person at home (email)",
  guidance: "Send it the night before to the person who'll raise the alarm.",
  root: "Email",
  fields,
  rules: { plugins: { lint: lint() }, require: { lint: ["lang", "contrast", "link-text"] }, root: { previewText: true } },
  example,
  render(input) {
    const v = input as unknown as Values;
    const who = v.walker?.split(" ")[0] ?? "I";
    const facts: Array<[string, string | undefined]> = [
      ["Wearing", v.wearing],
      ["Car", v.car],
      ["Medical", v.medical],
      ["Carrying", v.gear],
      ["Notes", v.notes],
    ];
    return (
      <Email theme={theme} lang="en" width={600} fonts={FONT_URLS} title={`Trip plan: ${v.route}, ${longDate(v.walkDate)}`} previewText={`If ${who === "I" ? "I'm" : `${who}'s`} not back by ${v.alarm}: ${v.emergency ?? "call the emergency services"}`.slice(0, 140)} style={{ gap: 0 }}>
        <Section style={{ padding: [28, 24, 12] }}>
          <Text style={{ ...label, color: FOREST }}>Trailnote · trip plan</Text>
        </Section>
        <Column style={{ apply: ["card"] }}>
          <Heading level={1}>{`${v.route}, ${longDate(v.walkDate)}`}</Heading>
          <Text>{`${who === "I" ? "I'm" : `${who} is`} walking ${v.outBack ? "up and back" : ""} ${v.route}: ${v.distance} km with ${v.ascent} m of climbing, starting at ${v.start} and expecting to be back by ${v.finish}.`.replace(/\s+/g, " ")}</Text>
          <Column style={{ gap: 4, padding: [14, 16], backgroundColor: ALARM_SOFT, border: { left: `4px solid ${ALARM}` } }}>
            <Text style={{ ...label, color: ALARM }}>{`If there's no word by ${v.alarm}`}</Text>
            <Text style={{ fontWeight: 700, color: INK }}>{v.emergency ?? "Call the emergency services and ask for mountain rescue."}</Text>
            <Text style={{ fontSize: 15, color: INK2 }}>{`Tell them the route, the start point (${v.startLat}, ${v.startLon}) and the details below. Sunset that day is ${v.sunset ?? "unknown"}.`}</Text>
          </Column>
          <Column style={{ gap: 6 }}>
            {facts
              .filter(([, x]) => x)
              .map(([k, x]) => (
                <Row key={k} style={{ gap: 12, padding: [6, 0], border: { top: `1px solid ${LINE}` } }}>
                  <Column style={{ width: 96 }}>
                    <Text style={label}>{k}</Text>
                  </Column>
                  <Column>
                    <Text style={{ fontSize: 15, color: INK }}>{x}</Text>
                  </Column>
                </Row>
              ))}
          </Column>
          <Column style={{ gap: 4, padding: [12, 14], backgroundColor: WASH }}>
            <Text style={label}>{who === "I" ? "Where I should be, roughly" : `Where ${who} should be, roughly`}</Text>
            {v.checkpoints.map((c) => (
              <Text key={`${c.label}${c.km}`} style={{ fontSize: 15, color: INK2 }}>{`${c.at}  ${c.label} (${c.km.toFixed(1)} km, ${c.ele} m)`}</Text>
            ))}
          </Column>
          <Text style={{ fontSize: 14, color: MUTED }}>Times are estimates from Naismith&apos;s rule, adjusted for pace. The printed plan is on the car dashboard too.</Text>
        </Column>
        <Section style={{ padding: [16, 24, 28] }}>
          <Text style={{ fontSize: 13, color: MUTED }}>{`Made with Trailnote, ${longDate(v.date)}. ${v.source ?? ""}`}</Text>
        </Section>
      </Email>
    );
  },
});
