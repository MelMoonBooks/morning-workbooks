import React from 'react';
import DayPage from './DayPage';
import { themedPages, themedImagePaths } from './ThemedPages';
import { getThemedDay, practicePlanFor, iso, FIRST_GRADE_WORDS } from '../../content/themed';
import type { Birthday } from '../../content/types';

// One day's worksheet, whichever kind it is: a fully themed two-page day
// (Catholic / Hindu days that have themed content) or the original one-page
// DayPage for every other day.

export interface WorksheetDayProps {
  day: number; month: number; year: number;
  childName: string; traditions: string[]; region: string[]; age: number;
  birthdays?: Birthday[];
  sightWords?: string[];   // the child's known words (defaults to the starting list)
  newWords?: string[];     // known words the stories don't use yet
}

const planCache = new Map<string, Record<string, string[]>>();
function practiceFor(p: WorksheetDayProps): string[] {
  const words = p.sightWords?.length ? p.sightWords : FIRST_GRADE_WORDS;
  const key = JSON.stringify([p.traditions, words, p.newWords ?? []]);
  if (!planCache.has(key)) planCache.set(key, practicePlanFor(p.traditions, words, p.newWords ?? []));
  return planCache.get(key)![iso(p.year, p.month, p.day)] ?? [];
}

export function isThemedDay(p: Pick<WorksheetDayProps, "traditions" | "year" | "month" | "day">) {
  return getThemedDay(p.traditions, p.year, p.month, p.day) !== null;
}

// The day's pages in print order (one for a regular day, two for a themed day)
export function worksheetPages(p: WorksheetDayProps): React.ReactElement[] {
  const pick = getThemedDay(p.traditions, p.year, p.month, p.day);
  if (!pick) {
    return [<DayPage key="day" day={p.day} month={p.month} year={p.year} childName={p.childName}
      traditions={p.traditions} region={p.region} age={p.age} birthdays={p.birthdays ?? []} />];
  }
  return themedPages({ pick, age: p.age, childName: p.childName, practice: practiceFor(p), birthdays: p.birthdays });
}

// Image paths (under /images, with .png) a themed day needs; [] for regular days
export function worksheetImagePaths(p: WorksheetDayProps): string[] {
  const pick = getThemedDay(p.traditions, p.year, p.month, p.day);
  return pick ? themedImagePaths(pick) : [];
}

// On-screen: the pages stacked, each with its own card shadow
export function WorksheetDay(props: WorksheetDayProps) {
  const pages = worksheetPages(props);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {pages.map((page, i) => (
        <div key={i} style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.08)", borderRadius: 8, overflow: "hidden" }}>{page}</div>
      ))}
    </div>
  );
}
