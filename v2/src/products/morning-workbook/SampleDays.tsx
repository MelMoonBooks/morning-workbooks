import React from 'react';
import { TraceRow, TraceLetter, RuledLine, SvgObject, SvgObjectType, LABEL_STYLE } from '../../shared/DrawingPrimitives';

// ── Sample days (prototype) ──
// A hand-written preview of the proposed layout, opened with ?sample=1.
// Every element of a day — picture, sight-word story, math, quote — comes
// from one theme. K/1st get a reading page; Preschool/TK get a big coloring
// page. If the layout is approved, this spec becomes the shape of the
// day-by-day Catholic and Hindu calendars.

interface SampleSpec {
  id: string;
  label: string;
  month: number; day: number; year: number;
  greeting: string;
  blurb: string;
  picture: string;          // small picture for page 1 (path under /images)
  instruction: string;
  fullPicture: string;      // big coloring page (Preschool/TK page 2)
  fullTitle: string;
  preKWord: string;         // word traced under the big coloring page
  preKLetter: string;
  sightWords: string[];     // traced on page 1, circled on page 2
  storyWords: string[];     // names/words not yet decodable, shown up front
  storyTitle: string;
  story: string[];          // one sentence per line, decodable for her level
  questions: string[];
  wordProblem: string;
  mathIcon: SvgObjectType;
  tenFrame: number;         // 1st grade: objects in the ten frame
  add: [number, number];
  preKCount: number;
  quote: string;
  quoteRef: string;
}

const SAMPLES: SampleSpec[] = [
  {
    id: "lucy", label: "Catholic · Saint Lucy",
    month: 12, day: 13, year: 2026,
    greeting: "Good morning",
    blurb: "Today is the feast of Saint Lucy. Her name means light!",
    picture: "christian-catholic/december_13.png",
    instruction: "Color Saint Lucy and her candles!",
    fullPicture: "samples/lucy_full.png",
    fullTitle: "Saint Lucy brings light",
    preKWord: "light", preKLetter: "L",
    sightWords: ["once", "could", "said"],
    storyWords: ["Lucy"],
    storyTitle: "Lucy and the Lamps",
    story: [
      "Once upon a time, Lucy had a plan.",
      "She saw kids with no lunch.",
      "She put lit lamps on a ring of twigs.",
      "She put the ring on.",
      "Then she could see the path.",
      "She went to the kids with a sack of buns.",
      "The kids said, \u201cThank you, Lucy!\u201d",
      "Lucy was glad to help.",
      "You can help, like Lucy!",
    ],
    questions: ["What did Lucy put on the ring of twigs?", "What did Lucy bring the kids?"],
    wordProblem: "Lucy has 4 lit lamps. She lights 3 more. How many lamps are lit now?",
    mathIcon: "candle", tenFrame: 7, add: [4, 3], preKCount: 4,
    quote: "You are the light of the world.", quoteRef: "Matthew 5:14",
  },
  {
    id: "ganesha", label: "Hindu · Ganesha and the Mango",
    month: 12, day: 16, year: 2026,
    greeting: "Namaste",
    blurb: "Ganesha is the remover of obstacles. Families pray to him before starting something new.",
    picture: "samples/ganesha_mango.png",
    instruction: "Color Ganesha and his mango!",
    fullPicture: "samples/ganesha_full.png",
    fullTitle: "Ganesha and the mango",
    preKWord: "mango", preKLetter: "M",
    sightWords: ["who", "could", "their"],
    storyWords: ["Ganesh", "Kartik", "mango"],
    storyTitle: "One Mango",
    story: [
      "Ganesh and Kartik had one mango.",
      "Who could get the mango?",
      "\u201cRun a lap of the whole land,\u201d said their mom and dad.",
      "Kartik went fast. Zip! Zip!",
      "Ganesh did not run.",
      "Ganesh went in a ring past his mom and dad.",
      "\u201cMy mom and dad are my whole land,\u201d said Ganesh.",
      "Ganesh got the mango!",
    ],
    questions: ["Who went fast?", "What did Ganesh get?"],
    wordProblem: "Ganesh has 5 mangoes. He gives 2 to Kartik. How many mangoes does Ganesh have now?",
    mathIcon: "mango", tenFrame: 6, add: [5, 2], preKCount: 3,
    quote: "Let your mother be a god to you. Let your father be a god to you.", quoteRef: "Taittiriya Upanishad 1.11.2",
  },
];

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY_NAMES = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const INK = "#1f2937";
const LINE = "#d1d5db";

// US Letter proportions at the worksheet's 540px width
const PAGE: React.CSSProperties = {
  width: 540, height: 699, background: "white", fontFamily: "Georgia,serif",
  display: "flex", flexDirection: "column", overflow: "hidden", boxSizing: "border-box",
};
const BOX: React.CSSProperties = { border: `1.5px solid ${LINE}`, borderRadius: 6, padding: "8px 10px" };

function Img({ src, alt }: { src: string; alt: string }) {
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <img src={`/images/${src}`} alt={alt} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
    </div>
  );
}

function MiniCalendar({ month, year }: { month: number; year: number }) {
  const first = new Date(year, month - 1, 1).getDay();
  const days = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div style={{ flexShrink: 0 }}>
      <div style={{ ...LABEL_STYLE, marginBottom: 4 }}>Circle today →</div>
      <div style={{ border: `1.5px solid ${LINE}`, borderRadius: 6, width: 180, overflow: "hidden" }}>
        <div style={{ background: "#f3f4f6", textAlign: "center", fontSize: 10, fontWeight: "bold", padding: "3px 0", borderBottom: `1px solid ${LINE}` }}>{MONTHS[month - 1]} {year}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", padding: 2 }}>
          {["S","M","T","W","T","F","S"].map((d, i) => <div key={i} style={{ textAlign: "center", fontSize: 8, fontWeight: "bold", color: "#9ca3af" }}>{d}</div>)}
          {cells.map((c, i) => <div key={i} style={{ textAlign: "center", fontSize: 9, height: 17, lineHeight: "17px", color: "#374151" }}>{c ?? ""}</div>)}
        </div>
      </div>
    </div>
  );
}

function Header({ s, name }: { s: SampleSpec; name: string }) {
  const date = new Date(s.year, s.month - 1, s.day);
  return (
    <>
      <div style={{ padding: "10px 18px 8px", borderBottom: `2px solid ${INK}`, textAlign: "center", fontSize: 20, fontWeight: "bold", color: INK }}>
        {s.greeting}, {name}!
      </div>
      <div style={{ padding: "8px 16px", borderBottom: `1.5px solid ${LINE}`, display: "flex", gap: 12 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, justifyContent: "center" }}>
          <div style={{ fontSize: 12, fontWeight: "bold", color: "#374151" }}>Name</div>
          <RuledLine h={36} />
          <div style={{ ...BOX, padding: "5px 9px" }}>
            <div style={{ fontSize: 14, fontWeight: "bold", color: INK }}>{DAY_NAMES[date.getDay()]}, {MONTHS[s.month - 1]} {s.day}</div>
            <div style={{ fontSize: 11, fontStyle: "italic", color: "#374151", lineHeight: 1.45, marginTop: 2 }}>{s.blurb}</div>
          </div>
        </div>
        <MiniCalendar month={s.month} year={s.year} />
      </div>
    </>
  );
}

function Footer({ s }: { s: SampleSpec }) {
  return (
    <div style={{ marginTop: "auto", borderTop: `2px solid ${INK}`, padding: "8px 20px", textAlign: "center", fontSize: 12, fontStyle: "italic", color: "#4b5563" }}>
      &ldquo;{s.quote}&rdquo; <span style={{ fontStyle: "normal", fontSize: 11, color: "#6b7280" }}>— {s.quoteRef}</span>
    </div>
  );
}

function Icons({ type, n, size = 26 }: { type: SvgObjectType; n: number; size?: number }) {
  return <>{Array.from({ length: n }, (_, i) => <SvgObject key={i} type={type} size={size} />)}</>;
}

// ── 1st grade / K · page 1 ──
function GradePage1({ s }: { s: SampleSpec }) {
  return (
    <div style={PAGE}>
      <Header s={s} name="Friend" />
      <div style={{ padding: "10px 16px", display: "flex", flexDirection: "column", gap: 10, flex: 1, minHeight: 0 }}>
        <div style={{ display: "flex", gap: 10, flex: 1, minHeight: 0 }}>
          <div style={{ ...BOX, flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={LABEL_STYLE}>Trace today's sight words</div>
            {s.sightWords.map(w => (
              <div key={w}>
                <TraceRow text={w} size={22} gap={2} />
                <RuledLine h={26} />
              </div>
            ))}
          </div>
          <div style={{ ...BOX, flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 12, fontWeight: "bold", color: INK, marginBottom: 4 }}>{s.instruction}</div>
            <Img src={s.picture} alt={s.instruction} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ ...BOX, flex: 1 }}>
            <div style={LABEL_STYLE}>How many? How many more make 10?</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", border: `1.5px solid ${INK}`, marginTop: 6 }}>
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} style={{ height: 34, display: "flex", alignItems: "center", justifyContent: "center", borderRight: i % 5 !== 4 ? `1px solid ${INK}` : "none", borderTop: i >= 5 ? `1px solid ${INK}` : "none" }}>
                  {i < s.tenFrame && <SvgObject type={s.mathIcon} size={26} />}
                </div>
              ))}
            </div>
            <div style={{ fontSize: 13, marginTop: 8 }}>I see ____ . I need ____ more.</div>
          </div>
          <div style={{ ...BOX, flex: 1 }}>
            <div style={LABEL_STYLE}>Add them up</div>
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 2, marginTop: 6 }}>
              <Icons type={s.mathIcon} n={s.add[0]} size={18} />
              <span style={{ fontSize: 20, margin: "0 4px" }}>+</span>
              <Icons type={s.mathIcon} n={s.add[1]} size={18} />
            </div>
            <div style={{ fontSize: 22, marginTop: 10, letterSpacing: 1 }}>{s.add[0]} + {s.add[1]} = ____</div>
          </div>
        </div>
      </div>
      <Footer s={s} />
    </div>
  );
}

// ── 1st grade / K · page 2: reading ──
function ReadingPage({ s }: { s: SampleSpec }) {
  return (
    <div style={PAGE}>
      <div style={{ padding: "10px 18px 8px", borderBottom: `2px solid ${INK}`, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontSize: 11, fontWeight: "bold", letterSpacing: 1, color: "#6b7280", textTransform: "uppercase" }}>Read with me</div>
        <div style={{ fontSize: 11, color: "#6b7280" }}>Story words: <b style={{ color: INK }}>{s.storyWords.join(", ")}</b></div>
      </div>
      <div style={{ padding: "12px 28px 6px" }}>
        <div style={{ fontSize: 19, fontWeight: "bold", color: INK, marginBottom: 8, fontFamily: "Verdana, Arial, sans-serif" }}>{s.storyTitle}</div>
        {s.story.map((line, i) => (
          <div key={i} style={{ fontSize: 16, lineHeight: 1.85, color: INK, fontFamily: "Verdana, Arial, sans-serif", wordSpacing: 3 }}>{line}</div>
        ))}
      </div>
      <div style={{ padding: "6px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ ...BOX, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={LABEL_STYLE}>Find and circle in the story:</div>
          {s.sightWords.map(w => <span key={w} style={{ fontSize: 16, fontWeight: "bold", border: `1.5px dashed #9ca3af`, borderRadius: 14, padding: "1px 10px" }}>{w}</span>)}
        </div>
        <div style={BOX}>
          {s.questions.map((q, i) => (
            <div key={i} style={{ marginBottom: i < s.questions.length - 1 ? 4 : 0 }}>
              <div style={{ fontSize: 13, fontFamily: "Verdana, Arial, sans-serif", color: INK, marginBottom: 6 }}>{i + 1}. {q}</div>
              <RuledLine h={26} />
            </div>
          ))}
        </div>
        <div style={{ ...BOX, display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <div style={LABEL_STYLE}>Story problem · read with a grown-up</div>
            <div style={{ fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>{s.wordProblem}</div>
            <div style={{ fontSize: 15, marginTop: 8 }}>Answer: ______</div>
          </div>
          <div style={{ width: 150, border: `1.5px dashed ${LINE}`, borderRadius: 6, fontSize: 9, color: "#9ca3af", display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 4, minHeight: 70 }}>draw it</div>
        </div>
      </div>
      <Footer s={s} />
    </div>
  );
}

// ── Preschool / TK · page 1 ──
function PreKPage1({ s }: { s: SampleSpec }) {
  return (
    <div style={PAGE}>
      <Header s={s} name="Friend" />
      <div style={{ padding: "10px 16px", display: "flex", flexDirection: "column", gap: 10, flex: 1, minHeight: 0 }}>
        <div style={{ display: "flex", gap: 10, flex: 1, minHeight: 0 }}>
          <div style={{ ...BOX, flex: 1 }}>
            <div style={LABEL_STYLE}>Trace the letter</div>
            <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
              {[0, 1, 2].map(i => <TraceLetter key={i} char={s.preKLetter} size={62} />)}
            </div>
            <div style={{ ...LABEL_STYLE, marginTop: 14 }}>Now write it yourself</div>
            <RuledLine h={70} />
            <div style={{ marginTop: 10 }}><RuledLine h={70} /></div>
          </div>
          <div style={{ ...BOX, flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 12, fontWeight: "bold", color: INK, marginBottom: 4 }}>{s.instruction}</div>
            <Img src={s.picture} alt={s.instruction} />
          </div>
        </div>
        <div style={BOX}>
          <div style={LABEL_STYLE}>Count them. Circle the number.</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
            <div style={{ display: "flex", gap: 6 }}><Icons type={s.mathIcon} n={s.preKCount} size={40} /></div>
            <div style={{ display: "flex", gap: 18, fontSize: 30, fontWeight: "bold", paddingRight: 12 }}>
              {[s.preKCount - 1, s.preKCount, s.preKCount + 1].map(n => <span key={n}>{n}</span>)}
            </div>
          </div>
        </div>
      </div>
      <Footer s={s} />
    </div>
  );
}

// ── Preschool / TK · page 2: big coloring page ──
function ColoringPage({ s }: { s: SampleSpec }) {
  return (
    <div style={PAGE}>
      <div style={{ padding: "12px 18px 6px", textAlign: "center", fontSize: 20, fontWeight: "bold", color: INK }}>{s.fullTitle}</div>
      <div style={{ flex: 1, minHeight: 0, display: "flex", padding: "0 24px" }}>
        <Img src={s.fullPicture} alt={s.fullTitle} />
      </div>
      <div style={{ padding: "6px 24px 14px", display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}>
        <div style={LABEL_STYLE}>Trace</div>
        <TraceRow text={s.preKWord} size={34} gap={3} />
      </div>
    </div>
  );
}

export default function SampleDays() {
  const pages: { title: string; el: React.ReactNode }[] = SAMPLES.flatMap(s => [
    { title: `${s.label} — 1st grade, page 1`, el: <GradePage1 s={s} /> },
    { title: `${s.label} — 1st grade, page 2 (reading)`, el: <ReadingPage s={s} /> },
    { title: `${s.label} — Preschool/TK, page 1`, el: <PreKPage1 s={s} /> },
    { title: `${s.label} — Preschool/TK, page 2 (coloring)`, el: <ColoringPage s={s} /> },
  ]);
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
        {pages.map((p, i) => (
          <React.Fragment key={i}>
            <div className="sample-title" style={{ fontFamily: "Georgia,serif", fontSize: 14, fontWeight: "bold", color: "#374151", marginTop: i ? 18 : 0 }}>{p.title}</div>
            <div className="sample-page" style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.12)" }}>{p.el}</div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
