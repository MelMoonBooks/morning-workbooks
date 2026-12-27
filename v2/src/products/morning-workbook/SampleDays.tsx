import React from 'react';
import { worksheetPages } from './WorksheetDay';
import { FIRST_GRADE_WORDS } from '../../content/themed';

// ── Themed days preview ──
// Every themed day (Dec 27 2026 – Jan 31 2027) on one printable page.
// Open with ?sample=1. Options:
//   &grade=first|kindergarten|tk|preschool   (default first)
//   &trad=both|christian-catholic|hindu      (default both)
//   &name=Asha                                (default Friend)
//   &from=2026-12-27&to=2027-01-31            (date range)

const AGE: Record<string, number> = { preschool: 3, tk: 4, kindergarten: 5, first: 6 };

export default function SampleDays() {
  const q = new URLSearchParams(window.location.search);
  const age = AGE[q.get("grade") ?? "first"] ?? 6;
  const trad = q.get("trad") ?? "both";
  const traditions = trad === "both" ? ["christian-catholic", "hindu"] : [trad];
  const name = q.get("name") ?? "";
  const from = new Date((q.get("from") ?? "2026-12-27") + "T12:00:00");
  const to = new Date((q.get("to") ?? "2027-01-31") + "T12:00:00");

  const days: Date[] = [];
  for (let t = new Date(from); t <= to; t.setDate(t.getDate() + 1)) days.push(new Date(t));

  return (
    <div className="sample-root" style={{ background: "#eef2f1", minHeight: "100vh", padding: "24px 0" }}>
      <style>{`
        @media print {
          @page { size: letter; margin: 0; }
          body { margin: 0; }
          .sample-root { background: white !important; padding: 0 !important; min-height: 0 !important; }
          .sample-wrap { gap: 0 !important; }
          .sample-title { display: none; }
          .sample-page { zoom: 1.5; box-shadow: none !important; margin: 0 !important; break-after: page; }
          .sample-page:last-child { break-after: auto; }
        }
      `}</style>
      <div className="sample-wrap" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {days.flatMap(dt => {
          const props = {
            day: dt.getDate(), month: dt.getMonth() + 1, year: dt.getFullYear(),
            childName: name, traditions, region: ["us"], age, sightWords: FIRST_GRADE_WORDS,
          };
          return worksheetPages(props).map((page, i) => (
            <React.Fragment key={`${dt.toDateString()}-${i}`}>
              {i === 0 && <div className="sample-title" style={{ fontFamily: "Georgia,serif", fontSize: 14, fontWeight: "bold", color: "#374151", marginTop: 18 }}>{dt.toDateString()}</div>}
              <div className="sample-page" style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.12)" }}>{page}</div>
            </React.Fragment>
          ));
        })}
      </div>
    </div>
  );
}
