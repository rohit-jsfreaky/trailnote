/**
 * The dashboard sheet: an A4 PDF to leave on the car dashboard at the trailhead (and with someone at home). The time
 * to raise the alarm at the top, who to call, then the walker, the route, the profile and the checkpoints with times:
 * everything a search team asks first.
 */
import { Column, Document, PageFooter, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { ALARM, ALARM_SOFT, COND, FONT_FILES, FOREST, INK, INK2, LINE, MUTED, PAPER, Profile, SANS, WASH, example, fields, longDate, type Values } from "./_shared/doc.tsx";

const W = 682;
const label = { fontFamily: SANS, fontWeight: 600, fontSize: 7.5, letterSpacing: 0.7, textTransform: "uppercase", color: MUTED } as const;

function Fact({ k, v, width }: { k: string; v?: string; width: number }) {
  return v ? (
    <Column style={{ width, gap: 2 }}>
      <Text style={label}>{k}</Text>
      <Text style={{ fontSize: 10, color: INK, lineHeight: 1.35 }}>{v}</Text>
    </Column>
  ) : null;
}

export default template({
  id: "trailnote.Dashboard",
  version: "1.0.0",
  label: "Dashboard sheet (PDF)",
  guidance: "Print it. Leave one on the car dashboard at the start and give one to the person at home.",
  root: "Document",
  formats: { a4: { size: "A4", orientation: "portrait" } },
  fields,
  example,
  render(input) {
    const v = input as unknown as Values;
    const half = (W - 20) / 2;
    return (
      <Document size="A4" margin={56} title={`Trip plan: ${v.route}`} lang="en" fonts={FONT_FILES} style={{ fontFamily: SANS, fontSize: 10, color: INK, gap: 12 }}>
        <Row style={{ width: W, alignItems: "end", padding: [0, 0, 8], border: { bottom: `1.5px solid ${INK}` } }}>
          <Column>
            <Text style={{ ...label, color: FOREST }}>Trailnote · trip plan · leave on the dashboard</Text>
          </Column>
          <Column style={{ width: 260 }}>
            <Text style={{ ...label, textAlign: "right" }}>{longDate(v.walkDate)}</Text>
          </Column>
        </Row>

        <Row style={{ width: W, gap: 0, border: `2px solid ${ALARM}` }}>
          <Column style={{ width: 230, backgroundColor: ALARM, padding: [12, 14], gap: 2 }}>
            <Text style={{ ...label, color: "#FBE7E8" }}>If not back by</Text>
            <Text style={{ fontFamily: COND, fontWeight: 700, fontSize: 46, lineHeight: 1, color: PAPER }}>{v.alarm}</Text>
            <Text style={{ fontSize: 9, color: "#FBE7E8" }}>{v.lateNight ? "after midnight" : longDate(v.walkDate).split(" ").slice(0, 3).join(" ")}</Text>
          </Column>
          <Column style={{ width: W - 4 - 230, padding: [12, 16], gap: 5, backgroundColor: ALARM_SOFT }}>
            <Text style={{ fontWeight: 700, fontSize: 12.5, color: ALARM }}>{v.emergency ?? "Call the emergency services and ask for mountain rescue."}</Text>
            {v.contact ? <Text style={{ fontSize: 10.5 }}>{`Then tell: ${v.contact}`}</Text> : null}
            <Text style={{ fontSize: 9.5, color: INK2 }}>{`Expected back ${v.finish} (${v.duration} walking, ${v.pace === 1 ? "Naismith's rule" : `Naismith's rule × ${v.pace}`}). Sunset ${v.sunset ?? "n/a"}. Start ${v.startLat}, ${v.startLon}.`}</Text>
          </Column>
        </Row>

        <Column style={{ width: W, gap: 3 }}>
          <Text style={{ fontWeight: 700, fontSize: 24, lineHeight: 1.15 }}>{v.route}</Text>
          <Text style={{ fontSize: 10.5, color: INK2 }}>{`${v.outBack ? "Up and back the same way" : "One way"} · ${v.distance} km · ${v.ascent} m of climbing · ${v.low}–${v.high} m · start ${v.start}`}</Text>
        </Column>

        <Column style={{ width: W, gap: 4 }}>
          <Profile v={v} width={W} height={120} />
          <Row style={{ width: W }}>
            <Column>
              <Text style={{ fontSize: 8, color: MUTED }}>0 km</Text>
            </Column>
            <Column style={{ width: 100 }}>
              <Text style={{ fontSize: 8, color: MUTED, textAlign: "right" }}>{`${v.distance} km`}</Text>
            </Column>
          </Row>
        </Column>

        <Column style={{ width: W, gap: 0 }}>
          <Row style={{ width: W, padding: [0, 0, 4] }}>
            {["Checkpoint", "km", "Height", "Expected"].map((h, i) => (
              <Column key={h} style={{ width: [W - 240, 80, 80, 80][i] }}>
                <Text style={{ ...label, textAlign: i ? "right" : "left" }}>{h}</Text>
              </Column>
            ))}
          </Row>
          {v.checkpoints.map((c, i) => (
            <Row key={`${c.label}${c.km}`} style={{ width: W, padding: [4, 0], border: { top: `0.75px solid ${LINE}` }, backgroundColor: i % 2 ? WASH : PAPER }}>
              <Column style={{ width: W - 240 }}>
                <Text style={{ fontSize: 10, fontWeight: c.label.startsWith("Summit") || c.label === "High point" ? 700 : 400, color: c.label.startsWith("Summit") ? ALARM : INK }}>{c.label}</Text>
              </Column>
              <Column style={{ width: 80 }}>
                <Text style={{ fontSize: 10, textAlign: "right" }}>{c.km.toFixed(1)}</Text>
              </Column>
              <Column style={{ width: 80 }}>
                <Text style={{ fontSize: 10, textAlign: "right" }}>{`${c.ele} m`}</Text>
              </Column>
              <Column style={{ width: 80 }}>
                <Text style={{ fontSize: 10, fontWeight: 700, textAlign: "right" }}>{c.at}</Text>
              </Column>
            </Row>
          ))}
        </Column>

        <Row style={{ width: W, gap: 20, padding: [10, 0, 0], border: { top: `1px solid ${LINE}` }, alignItems: "start" }}>
          <Column style={{ width: half, gap: 8 }}>
            <Fact k="Walker" v={v.walker} width={half} />
            <Fact k="Wearing" v={v.wearing} width={half} />
            <Fact k="Medical" v={v.medical} width={half} />
          </Column>
          <Column style={{ width: half, gap: 8 }}>
            <Fact k="Car" v={v.car} width={half} />
            <Fact k="Carrying" v={v.gear} width={half} />
            <Fact k="Notes" v={v.notes} width={half} />
          </Column>
        </Row>

        <PageFooter style={{ padding: [8, 0, 0], border: { top: `0.75px solid ${LINE}` } }}>
          <Text style={{ fontSize: 7.5, color: MUTED }}>{`Trailnote · made ${longDate(v.date)} · times are estimates (Naismith's rule) · ${v.source ?? ""}`}</Text>
        </PageFooter>
      </Document>
    );
  },
});
