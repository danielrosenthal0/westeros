import { AGOT } from "./data/agot";
import { ACOK } from "./data/acok";
import { ASOS } from "./data/asos";
import { AFFC } from "./data/affc";
import { ADWD } from "./data/adwd";
import type { LocationId } from "./locations";
import { isOneOff } from "./povs";
import type { Book, RawChapter } from "./types";

const mk = (id: string, title: string, short: string, raw: RawChapter[], first: number, last: number): Book => ({
  id,
  title,
  short,
  chapters: raw.map(([t, pov, loc], index) => ({ index, title: t, pov, loc })),
  defaultFirstPage: first,
  defaultLastPage: last,
});

// Default page ranges are rough guesses for US mass-market paperbacks; the UI asks readers to set their own.
export const BOOKS: Book[] = [
  mk("agot", "A Game of Thrones", "AGOT", AGOT, 1, 807),
  mk("acok", "A Clash of Kings", "ACOK", ACOK, 1, 969),
  mk("asos", "A Storm of Swords", "ASOS", ASOS, 1, 1128),
  mk("affc", "A Feast for Crows", "AFFC", AFFC, 1, 976),
  mk("adwd", "A Dance with Dragons", "ADWD", ADWD, 1, 1056),
];

export type PovState = {
  pov: string;
  loc: LocationId;
  bookIndex: number;
  chapterIndex: number;
  chapterTitle: string;
  isCurrent: boolean;
  /** chapters since last seen (within the current book), or null if last seen in an earlier book */
  chaptersAgo: number | null;
  trail: LocationId[];
};

/**
 * Everyone's last known position as of the END of chapter `chapterIndex` of book `bookIndex`.
 * Only information from chapters the reader has reached is used, so nothing ahead is revealed.
 */
export function snapshot(bookIndex: number, chapterIndex: number, includeEarlierBooks: boolean): PovState[] {
  const state = new Map<string, PovState>();
  for (let b = 0; b <= bookIndex; b++) {
    const chapters = BOOKS[b].chapters;
    const end = b === bookIndex ? chapterIndex : chapters.length - 1;
    for (let c = 0; c <= end && c < chapters.length; c++) {
      const ch = chapters[c];
      const isCurrent = b === bookIndex && c === chapterIndex;
      if (isOneOff(ch.title) && !isCurrent) continue;
      const prev = state.get(ch.pov);
      const trail = prev ? [...prev.trail] : [];
      if (trail[trail.length - 1] !== ch.loc) trail.push(ch.loc);
      state.set(ch.pov, {
        pov: ch.pov,
        loc: ch.loc,
        bookIndex: b,
        chapterIndex: c,
        chapterTitle: ch.title,
        isCurrent,
        chaptersAgo: b === bookIndex ? chapterIndex - c : null,
        trail,
      });
    }
  }
  return [...state.values()]
    .filter((s) => includeEarlierBooks || s.bookIndex === bookIndex)
    .sort((a, b) => (a.isCurrent ? -1 : b.isCurrent ? 1 : (a.chaptersAgo ?? 1e9) - (b.chaptersAgo ?? 1e9)));
}
