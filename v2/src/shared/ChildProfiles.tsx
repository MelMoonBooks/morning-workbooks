import React, { useEffect, useRef, useState } from 'react';
import type { Birthday } from '../content/types';
import { FIRST_GRADE_WORDS } from '../content/themed';

// ── Saved children ──
// Remembers each child's worksheet settings, sight words and curriculum
// notes in this browser (localStorage), so a parent can come back and pick
// up where they left off. Nothing is sent anywhere.

export interface ChildSettings {
  childName: string;
  grade: string;
  traditions: string[];
  regions: string[];
  birthdays: Birthday[];
  sightWords: string[];       // every sight word the child knows
  curriculumNotes: string;    // what the class is working on now
}

interface SavedChild extends ChildSettings { id: string; updatedAt: string; wordLog: { date: string; words: string[] }[] }

const KEY = "melmoon_children_v1";
const ACTIVE_KEY = "melmoon_active_child_v1";

const load = (): SavedChild[] => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
};
const store = (kids: SavedChild[]) => {
  try { localStorage.setItem(KEY, JSON.stringify(kids)); } catch { /* storage full or blocked */ }
};

// Words the stories don't use yet: practiced on their own until stories catch up.
export const newWordsOf = (sightWords: string[]) => {
  const base = new Set(FIRST_GRADE_WORDS);
  return sightWords.filter(w => !base.has(w));
};

const parseWords = (text: string) =>
  [...new Set(text.toLowerCase().split(/[\s,;]+/).map(w => w.replace(/[^a-z']/g, "")).filter(Boolean))];

const today = () => new Date().toISOString().slice(0, 10);

interface Props {
  value: ChildSettings;
  onChange: (patch: Partial<ChildSettings>) => void;
  ui: { text: string; muted: string; faint: string; border: string; card: string; accent: string; accentText: string };
}

export function ChildProfilesCard({ value, onChange, ui }: Props) {
  const [kids, setKids] = useState<SavedChild[]>(load);
  const [activeId, setActiveId] = useState<string | null>(() => {
    try { return localStorage.getItem(ACTIVE_KEY); } catch { return null; }
  });
  const [showReading, setShowReading] = useState(false);
  const [newWordText, setNewWordText] = useState("");
  const [copied, setCopied] = useState(false);
  const loadedRef = useRef(false);

  // On first load, restore the last child used on this device
  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    const kid = kids.find(k => k.id === activeId);
    if (kid) onChange(pick(kid));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save every change to the active child
  useEffect(() => {
    if (!activeId || !loadedRef.current) return;
    setKids(prev => {
      const next = prev.map(k => k.id === activeId ? { ...k, ...value, updatedAt: new Date().toISOString() } : k);
      store(next);
      return next;
    });
  }, [activeId, value]);

  const select = (id: string | null) => {
    setActiveId(id);
    try { id ? localStorage.setItem(ACTIVE_KEY, id) : localStorage.removeItem(ACTIVE_KEY); } catch {}
    const kid = kids.find(k => k.id === id);
    if (kid) onChange(pick(kid));
  };

  const saveNew = () => {
    if (!value.childName.trim()) { alert("Type the child's name first, then save."); return; }
    const kid: SavedChild = { ...value, id: Math.random().toString(36).slice(2, 10), updatedAt: new Date().toISOString(), wordLog: [] };
    const next = [...kids, kid];
    setKids(next); store(next); select(kid.id);
  };

  const remove = () => {
    const kid = kids.find(k => k.id === activeId);
    if (!kid || !confirm(`Remove ${kid.childName}'s saved profile from this device?`)) return;
    const next = kids.filter(k => k.id !== activeId);
    setKids(next); store(next); select(null);
  };

  const addWords = () => {
    const words = parseWords(newWordText).filter(w => !value.sightWords.includes(w));
    if (!words.length) { setNewWordText(""); return; }
    onChange({ sightWords: [...value.sightWords, ...words] });
    if (activeId) {
      setKids(prev => {
        const next = prev.map(k => k.id === activeId ? { ...k, wordLog: [...(k.wordLog || []), { date: today(), words }] } : k);
        store(next);
        return next;
      });
    }
    setNewWordText("");
  };

  const active = kids.find(k => k.id === activeId);
  const fresh = newWordsOf(value.sightWords);
  const showsReading = value.grade === "first" || value.grade === "kindergarten";

  const copyForClaude = async () => {
    const text = [
      `Child: ${value.childName || "(no name)"} · grade: ${value.grade}`,
      `Traditions: ${value.traditions.join(", ")}`,
      `Sight words known (${value.sightWords.length}): ${value.sightWords.join(", ")}`,
      fresh.length ? `New since the stories were written: ${fresh.join(", ")}` : "",
      ...(active?.wordLog || []).map(l => `Added ${l.date}: ${l.words.join(", ")}`),
      `Curriculum notes: ${value.curriculumNotes.trim() || "(none)"}`,
    ].filter(Boolean).join("\n");
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { prompt("Copy this:", text); }
  };

  const chip = (selected: boolean): React.CSSProperties => ({
    padding: "6px 12px", borderRadius: 16, cursor: "pointer", fontSize: 12, fontWeight: "bold",
    border: `1.5px solid ${selected ? ui.accent : ui.border}`,
    background: selected ? ui.accent : ui.card, color: selected ? ui.accentText : ui.text,
  });
  const label: React.CSSProperties = { fontSize: 10, fontWeight: "bold", color: ui.muted, marginBottom: 4, letterSpacing: 0.5 };
  const input: React.CSSProperties = { width: "100%", padding: "6px 10px", borderRadius: 7, border: `1.5px solid ${ui.border}`, fontSize: 13, boxSizing: "border-box", fontFamily: "Georgia,serif" };

  return (
    <div style={{ background: ui.card, borderRadius: 12, border: `1.5px solid ${ui.border}`, padding: 16, marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ fontSize: 13, fontWeight: "bold", color: ui.text, textTransform: "uppercase", letterSpacing: 0.8, marginRight: 4 }}>My children</div>
        {kids.map(k => (
          <button key={k.id} onClick={() => select(k.id === activeId ? null : k.id)} style={chip(k.id === activeId)}>{k.childName}</button>
        ))}
        <button onClick={saveNew} style={{ ...chip(false), borderStyle: "dashed" }}>+ Save as a new child</button>
      </div>
      <div style={{ fontSize: 11, color: ui.faint, marginTop: 6, fontStyle: "italic" }}>
        {active
          ? <>Changes to {active.childName}'s settings save automatically on this device. <button onClick={remove} style={{ background: "none", border: "none", padding: 0, color: ui.faint, textDecoration: "underline", cursor: "pointer", fontSize: 11 }}>Remove</button></>
          : "Type a name and pick the settings below, then save, so they're here next time."}
      </div>

      {showsReading && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px dashed ${ui.border}` }}>
          <button onClick={() => setShowReading(v => !v)} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 12, fontWeight: "bold", color: ui.text }}>
            {showReading ? "▼" : "▶"} Reading progress · {value.sightWords.length} sight words{fresh.length ? ` (${fresh.length} new)` : ""}
          </button>
          {showReading && (
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <div style={label}>ADD NEW SIGHT WORDS</div>
                <div style={{ display: "flex", gap: 6 }}>
                  <input value={newWordText} onChange={e => setNewWordText(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") addWords(); }}
                    placeholder="e.g. where, some, very" style={input} />
                  <button onClick={addWords} style={{ ...chip(true), borderRadius: 7, flexShrink: 0 }}>Add</button>
                </div>
                <div style={{ fontSize: 11, color: ui.faint, marginTop: 4, lineHeight: 1.5 }}>
                  New words are traced right away, every other day. The stories use them once they're rewritten.
                </div>
              </div>
              <div>
                <div style={label}>WORDS {value.childName ? value.childName.toUpperCase() + " KNOWS" : "ALREADY KNOWN"} (tap × to remove)</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {value.sightWords.map(w => (
                    <span key={w} style={{ fontSize: 12, padding: "2px 4px 2px 8px", borderRadius: 10, border: `1px solid ${fresh.includes(w) ? ui.accent : ui.border}`, background: fresh.includes(w) ? "#eef7f6" : "transparent", color: ui.text }}>
                      {w}
                      <button onClick={() => onChange({ sightWords: value.sightWords.filter(x => x !== w) })}
                        aria-label={`Remove ${w}`} style={{ background: "none", border: "none", padding: "0 3px", color: ui.faint, cursor: "pointer", fontSize: 12 }}>×</button>
                    </span>
                  ))}
                </div>
                {value.sightWords.length < FIRST_GRADE_WORDS.length && (
                  <button onClick={() => onChange({ sightWords: [...new Set([...FIRST_GRADE_WORDS, ...value.sightWords])] })}
                    style={{ marginTop: 6, background: "none", border: "none", padding: 0, color: ui.muted, textDecoration: "underline", cursor: "pointer", fontSize: 11 }}>
                    Restore the starting list
                  </button>
                )}
              </div>
              <div>
                <div style={label}>WHAT THE CLASS IS WORKING ON</div>
                <textarea value={value.curriculumNotes} onChange={e => onChange({ curriculumNotes: e.target.value })}
                  rows={3} placeholder="e.g. Unit 5: long vowels ai and ay. Math: subtracting within 10."
                  style={{ ...input, resize: "vertical", lineHeight: 1.5 }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <button onClick={copyForClaude} style={{ ...chip(false), borderRadius: 7 }}>{copied ? "✓ Copied" : "Copy for Claude"}</button>
                <div style={{ fontSize: 11, color: ui.faint, lineHeight: 1.5, flex: "1 1 240px" }}>
                  When you want next month's stories, paste this into Claude so it writes them with her new words and the class's current phonics.
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function pick(k: SavedChild): ChildSettings {
  return {
    childName: k.childName, grade: k.grade, traditions: k.traditions, regions: k.regions,
    birthdays: k.birthdays || [], sightWords: k.sightWords?.length ? k.sightWords : FIRST_GRADE_WORDS,
    curriculumNotes: k.curriculumNotes || "",
  };
}
