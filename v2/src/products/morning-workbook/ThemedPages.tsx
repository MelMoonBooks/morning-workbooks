import React from 'react';
import { TraceRow, TraceLetter, RuledLine, SvgObject, SvgObjectType, LABEL_STYLE } from '../../shared/DrawingPrimitives';
import { ImageCacheContext } from '../../shared/ImageCache';
import type { Birthday } from '../../content/types';
import { themedImage, withName, type ThemedPick } from '../../content/themed';

// ── Fully themed day: two pages ──
//   1st grade:      page 1 (sight words, picture, math) + reading page
//   Kindergarten:   page 1 (sight words, picture, math) + big coloring page
//   Preschool / TK: page 1 (letter, picture, counting)  + big coloring page
// Every element comes from the day's one theme (content/themed).

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY_NAMES = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const INK = "#1f2937";
const LINE = "#d1d5db";
const READ_FONT = "Verdana, Arial, sans-serif";

// US Letter proportions at the worksheet's 540px width
export const THEMED_PAGE_W = 540;
export const THEMED_PAGE_H = 699;
const PAGE: React.CSSProperties = {
  width: THEMED_PAGE_W, height: THEMED_PAGE_H, background: "white", fontFamily: "Georgia,serif",
  display: "flex", flexDirection: "column", overflow: "hidden", boxSizing: "border-box",
};
const BOX: React.CSSProperties = { border: `1.5px solid ${LINE}`, borderRadius: 6, padding: "8px 10px" };

export interface ThemedPageProps {
  pick: ThemedPick;
  age: number;
  childName: string;
  practice: string[];        // the day's sight words to trace (1st grade / K)
  birthdays?: Birthday[];
}

interface Ctx extends ThemedPageProps { y: number; m: number; d: number }

function Img({ path, alt }: { path: string; alt: string }) {
  const cache = React.useContext(ImageCacheContext);
  const [failed, setFailed] = React.useState(false);
  const key = path.replace(/\.png$/, "");
  const src = cache[key] ?? `/images/${path}`;
  if (failed && !cache[key]) {
    return (
      <div style={{ flex: 1, minHeight: 0, border: `2px dashed ${LINE}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 12, fontSize: 12, color: "#9ca3af", fontStyle: "italic" }}>
        {alt}
      </div>
    );
  }
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <img src={src} alt={alt} onError={() => setFailed(true)} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
    </div>
  );
}

function MiniCalendar({ m, y, d }: { m: number; y: number; d: number }) {
  const first = new Date(y, m - 1, 1).getDay();
  const days = new Date(y, m, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div style={{ flexShrink: 0 }}>
      <div style={{ ...LABEL_STYLE, marginBottom: 4 }}>Circle today →</div>
      <div style={{ border: `1.5px solid ${LINE}`, borderRadius: 6, width: 180, overflow: "hidden" }}>
        <div style={{ background: "#f3f4f6", textAlign: "center", fontSize: 10, fontWeight: "bold", padding: "3px 0", borderBottom: `1px solid ${LINE}` }}>{MONTHS[m - 1]} {y}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", padding: 2 }}>
          {["S","M","T","W","T","F","S"].map((x, i) => <div key={i} style={{ textAlign: "center", fontSize: 8, fontWeight: "bold", color: "#9ca3af" }}>{x}</div>)}
          {cells.map((c, i) => <div key={i} style={{ textAlign: "center", fontSize: 9, height: 17, lineHeight: "17px", color: "#374151" }}>{c ?? ""}</div>)}
        </div>
      </div>
    </div>
  );
}

function Header({ c }: { c: Ctx }) {
  const date = new Date(c.y, c.m - 1, c.d);
  const greeting = c.pick.tradition === "hindu" ? "Namaste" : "Good morning";
  const bdays = (c.birthdays ?? []).filter(b => b.name.trim() && b.month === c.m && b.day === c.d);
  return (
    <>
      <div style={{ padding: "10px 18px 8px", borderBottom: `2px solid ${INK}`, textAlign: "center", fontSize: 20, fontWeight: "bold", color: INK }}>
        {greeting}, {c.childName.trim() || "Friend"}!
      </div>
      <div style={{ padding: "8px 16px", borderBottom: `1.5px solid ${LINE}`, display: "flex", gap: 12 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, justifyContent: "center" }}>
          <div style={{ fontSize: 12, fontWeight: "bold", color: "#374151" }}>Name</div>
          <RuledLine h={36} />
          <div style={{ ...BOX, padding: "5px 9px" }}>
            <div style={{ fontSize: 14, fontWeight: "bold", color: INK }}>{DAY_NAMES[date.getDay()]}, {MONTHS[c.m - 1]} {c.d}</div>
            <div style={{ fontSize: 11, fontStyle: "italic", color: "#374151", lineHeight: 1.45, marginTop: 2 }}>{c.pick.day.blurb}</div>
            {bdays.map(b => (
              <div key={b.id} style={{ fontSize: 11, fontWeight: "bold", color: INK, marginTop: 3 }}>Today is {b.name.trim()}'s birthday! 🎂</div>
            ))}
          </div>
        </div>
        <MiniCalendar m={c.m} y={c.y} d={c.d} />
      </div>
    </>
  );
}

function Icons({ type, n, size = 26 }: { type: SvgObjectType; n: number; size?: number }) {
  return <>{Array.from({ length: n }, (_, i) => <SvgObject key={i} type={type} size={size} />)}</>;
}

// ── 1st grade / K · page 1 ──
function GradePage1({ c }: { c: Ctx }) {
  const t = c.pick.day;
  return (
    <div style={PAGE}>
      <Header c={c} />
      <div style={{ padding: "10px 16px 18px", display: "flex", flexDirection: "column", gap: 10, flex: 1, minHeight: 0 }}>
        <div style={{ display: "flex", gap: 10, flex: 1, minHeight: 0 }}>
          <div style={{ ...BOX, flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={LABEL_STYLE}>Trace today's sight words</div>
            {c.practice.map(w => (
              <div key={w}>
                <TraceRow text={w} size={22} gap={2} />
                <RuledLine h={26} />
              </div>
            ))}
          </div>
          <div style={{ ...BOX, flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 12, fontWeight: "bold", color: INK, marginBottom: 4 }}>{t.instruction}</div>
            <Img path={themedImage(c.pick.tradition, t.date)} alt={t.picture} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ ...BOX, flex: 1 }}>
            <div style={LABEL_STYLE}>How many? How many more make 10?</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", border: `1.5px solid ${INK}`, marginTop: 6 }}>
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} style={{ height: 34, display: "flex", alignItems: "center", justifyContent: "center", borderRight: i % 5 !== 4 ? `1px solid ${INK}` : "none", borderTop: i >= 5 ? `1px solid ${INK}` : "none" }}>
                  {i < t.tenFrame && <SvgObject type={t.mathIcon} size={26} />}
                </div>
              ))}
            </div>
            <div style={{ fontSize: 13, marginTop: 8 }}>I see ____ . I need ____ more.</div>
          </div>
          <div style={{ ...BOX, flex: 1 }}>
            <div style={LABEL_STYLE}>Add them up</div>
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 2, marginTop: 6 }}>
              <Icons type={t.mathIcon} n={t.add[0]} size={18} />
              <span style={{ fontSize: 20, margin: "0 4px" }}>+</span>
              <Icons type={t.mathIcon} n={t.add[1]} size={18} />
            </div>
            <div style={{ fontSize: 22, marginTop: 10, letterSpacing: 1 }}>{t.add[0]} + {t.add[1]} = ____</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 1st grade · page 2: reading ──
function ReadingPage({ c }: { c: Ctx }) {
  const t = c.pick.day;
  const storyText = t.story.join(" ").toLowerCase();
  const circle = c.practice.filter(w => new RegExp(`\\b${w}\\b`).test(storyText));
  const long = t.story.length > 7 || t.story.some(l => l.length > 52);
  return (
    <div style={PAGE}>
      <div style={{ padding: "10px 18px 8px", borderBottom: `2px solid ${INK}`, display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
        <div style={{ fontSize: 11, fontWeight: "bold", letterSpacing: 1, color: "#6b7280", textTransform: "uppercase", flexShrink: 0 }}>Read with me</div>
        {t.storyWords.length > 0 && (
          <div style={{ fontSize: 11, color: "#6b7280", textAlign: "right" }}>Story words: <b style={{ color: INK }}>{t.storyWords.join(", ")}</b></div>
        )}
      </div>
      <div style={{ padding: "12px 28px 6px" }}>
        <div style={{ fontSize: 19, fontWeight: "bold", color: INK, marginBottom: 8, fontFamily: READ_FONT }}>{t.storyTitle}</div>
        {t.story.map((line, i) => (
          <div key={i} style={{ fontSize: long ? 15 : 16, lineHeight: long ? 1.7 : 1.85, color: INK, fontFamily: READ_FONT, wordSpacing: 3 }}>{line}</div>
        ))}
      </div>
      <div style={{ padding: "6px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        {circle.length > 0 && (
          <div style={{ ...BOX, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={LABEL_STYLE}>Find and circle in the story:</div>
            {circle.map(w => <span key={w} style={{ fontSize: 16, fontWeight: "bold", border: `1.5px dashed #9ca3af`, borderRadius: 14, padding: "1px 10px" }}>{w}</span>)}
          </div>
        )}
        <div style={BOX}>
          {t.questions.map((q, i) => (
            <div key={i} style={{ marginBottom: i < t.questions.length - 1 ? 4 : 0 }}>
              <div style={{ fontSize: 13, fontFamily: READ_FONT, color: INK, marginBottom: 6 }}>{i + 1}. {q}</div>
              <RuledLine h={26} />
            </div>
          ))}
        </div>
        <div style={{ ...BOX, display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <div style={LABEL_STYLE}>Story problem · read with a grown-up</div>
            <div style={{ fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>{t.wordProblem}</div>
            <div style={{ fontSize: 15, marginTop: 8 }}>Answer: ______</div>
          </div>
          <div style={{ width: 150, border: `1.5px dashed ${LINE}`, borderRadius: 6, fontSize: 9, color: "#9ca3af", display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 4, minHeight: 70 }}>draw it</div>
        </div>
      </div>
      <div style={{ marginTop: "auto", borderTop: `2px solid ${INK}`, padding: "8px 20px", textAlign: "center", fontSize: 12, fontStyle: "italic", color: "#4b5563" }}>
        &ldquo;{t.quote}&rdquo; <span style={{ fontStyle: "normal", fontSize: 11, color: "#6b7280" }}>— {t.quoteRef}</span>
      </div>
    </div>
  );
}

// ── Preschool / TK · page 1 ──
function PreKPage1({ c }: { c: Ctx }) {
  const t = c.pick.day;
  return (
    <div style={PAGE}>
      <Header c={c} />
      <div style={{ padding: "10px 16px 18px", display: "flex", flexDirection: "column", gap: 10, flex: 1, minHeight: 0 }}>
        <div style={{ display: "flex", gap: 10, flex: 1, minHeight: 0 }}>
          <div style={{ ...BOX, flex: 1 }}>
            <div style={LABEL_STYLE}>Trace the letter</div>
            <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
              {[0, 1, 2].map(i => <TraceLetter key={i} char={t.preKLetter} size={62} />)}
            </div>
            <div style={{ ...LABEL_STYLE, marginTop: 14 }}>Now write it yourself</div>
            <RuledLine h={70} />
            <div style={{ marginTop: 10 }}><RuledLine h={70} /></div>
          </div>
          <div style={{ ...BOX, flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 12, fontWeight: "bold", color: INK, marginBottom: 4 }}>{t.instruction}</div>
            <Img path={themedImage(c.pick.tradition, t.date)} alt={t.picture} />
          </div>
        </div>
        <div style={BOX}>
          <div style={LABEL_STYLE}>Count them. Circle the number.</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
            <div style={{ display: "flex", gap: 6 }}><Icons type={t.mathIcon} n={t.preKCount} size={40} /></div>
            <div style={{ display: "flex", gap: 18, fontSize: 30, fontWeight: "bold", paddingRight: 12 }}>
              {[Math.max(1, t.preKCount - 1), Math.max(2, t.preKCount), Math.max(3, t.preKCount + 1)].map(n => <span key={n}>{n}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Preschool / TK / K · page 2: big coloring page ──
function ColoringPage({ c }: { c: Ctx }) {
  const t = c.pick.day;
  return (
    <div style={PAGE}>
      <div style={{ padding: "12px 18px 6px", textAlign: "center", fontSize: 20, fontWeight: "bold", color: INK }}>{t.fullTitle}</div>
      <div style={{ flex: 1, minHeight: 0, display: "flex", padding: "0 24px" }}>
        <Img path={themedImage(c.pick.tradition, t.date, true)} alt={t.fullPicture} />
      </div>
      <div style={{ padding: "6px 24px 14px", display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}>
        <div style={LABEL_STYLE}>Trace</div>
        <TraceRow text={t.preKWord} size={34} gap={3} />
      </div>
    </div>
  );
}

// The two pages for a themed day, in print order.
export function themedPages(props: ThemedPageProps): React.ReactElement[] {
  const [y, m, d] = props.pick.day.date.split("-").map(Number);
  const n = (t: string) => withName(t, props.childName);
  const day = props.pick.day;
  const named = {
    ...day, blurb: n(day.blurb), storyTitle: n(day.storyTitle), story: day.story.map(n),
    questions: day.questions.map(n), wordProblem: n(day.wordProblem),
  };
  const c: Ctx = { ...props, pick: { ...props.pick, day: named }, y, m, d };
  if (props.age >= 6) return [<GradePage1 key="p1" c={c} />, <ReadingPage key="p2" c={c} />];
  if (props.age === 5) return [<GradePage1 key="p1" c={c} />, <ColoringPage key="p2" c={c} />];
  return [<PreKPage1 key="p1" c={c} />, <ColoringPage key="p2" c={c} />];
}

// Image paths a themed day needs (for pre-fetching before a PDF is built)
export function themedImagePaths(pick: ThemedPick): string[] {
  return [themedImage(pick.tradition, pick.day.date), themedImage(pick.tradition, pick.day.date, true)];
}
