"use client";

import { useEffect, useMemo, useState } from "react";
import WesterosMap from "./WesterosMap";
import { BOOKS, snapshot, type PovState } from "@/lib/books";
import { addAnchor, estimateChapter, type Calibration } from "@/lib/estimate";
import { getLocation } from "@/lib/locations";
import { povColor, povInitials } from "@/lib/povs";

const STORAGE_KEY = "westeros-map:v1";

type Saved = {
  bookIndex: number;
  pages: Record<string, number | null>;
  cals: Record<string, Calibration>;
  includeEarlier: boolean;
  showAllTrails: boolean;
};

function defaultCal(i: number): Calibration {
  const b = BOOKS[i];
  return { firstPage: b.defaultFirstPage, lastPage: b.defaultLastPage, anchors: [] };
}

function chapterLabel(bookIndex: number, idx: number) {
  const chapters = BOOKS[bookIndex].chapters;
  const ch = chapters[idx];
  if (!ch) return "";
  if (ch.title === "Prologue" || ch.title === "Epilogue") return ch.title;
  const numbered = chapters.filter((c) => c.title !== "Prologue" && c.title !== "Epilogue").length;
  return `Chapter ${idx} of ${numbered}`;
}

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [bookIndex, setBookIndex] = useState(0);
  const [pages, setPages] = useState<Record<string, number | null>>({});
  const [cals, setCals] = useState<Record<string, Calibration>>({});
  const [includeEarlier, setIncludeEarlier] = useState(false);
  const [showAllTrails, setShowAllTrails] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [showEdition, setShowEdition] = useState(false);
  const [listOpen, setListOpen] = useState(true);
  const [focus, setFocus] = useState<{ x: number; y: number; w: number; key: number } | null>(null);

  // restore from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw) as Partial<Saved>;
        /* eslint-disable react-hooks/set-state-in-effect */
        if (typeof s.bookIndex === "number" && BOOKS[s.bookIndex]) setBookIndex(s.bookIndex);
        if (s.pages) setPages(s.pages);
        if (s.cals) setCals(s.cals);
        if (typeof s.includeEarlier === "boolean") setIncludeEarlier(s.includeEarlier);
        if (typeof s.showAllTrails === "boolean") setShowAllTrails(s.showAllTrails);
      }
    } catch {
      /* ignore corrupt storage */
    }
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const s: Saved = { bookIndex, pages, cals, includeEarlier, showAllTrails };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }, [loaded, bookIndex, pages, cals, includeEarlier, showAllTrails]);

  const book = BOOKS[bookIndex];
  const cal = cals[book.id] ?? defaultCal(bookIndex);
  const page = pages[book.id] ?? null;
  const hasData = book.chapters.length > 0;

  const chapterIndex = page != null && hasData ? estimateChapter(page, cal, book.chapters.length) : null;
  const chapter = chapterIndex != null ? book.chapters[chapterIndex] : null;

  const povs: PovState[] = useMemo(
    () => (chapterIndex == null ? [] : snapshot(bookIndex, chapterIndex, includeEarlier)),
    [bookIndex, chapterIndex, includeEarlier],
  );

  const setPage = (v: string) => {
    const n = parseInt(v, 10);
    setPages((p) => ({ ...p, [book.id]: Number.isFinite(n) && n > 0 ? n : null }));
  };

  const nudge = (delta: number) => {
    if (page == null || chapterIndex == null) return;
    const next = Math.max(0, Math.min(book.chapters.length - 1, chapterIndex + delta));
    setCals((c) => ({ ...c, [book.id]: addAnchor(cal, page, next) }));
  };

  const updateCal = (patch: Partial<Calibration>) => setCals((c) => ({ ...c, [book.id]: { ...cal, ...patch } }));

  const select = (pov: string | null) => {
    setSelected(pov);
    if (pov) {
      const p = povs.find((x) => x.pov === pov);
      if (p) {
        const l = getLocation(p.loc);
        setFocus({ x: l.x, y: l.y, w: 520, key: Date.now() });
      }
    }
  };

  // Re-fit the map when the book changes or the reader first enters a page.
  const fitKey = loaded && page != null ? `${book.id}:${includeEarlier}` : null;

  const currentLoc = chapter ? getLocation(chapter.loc) : null;
  const confirmed = page != null && cal.anchors.some((a) => a.page === page);

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden bg-[#a9bfbd] text-[#2d2416] md:flex-row">
      <div className="relative order-1 min-h-0 flex-1 md:order-2">
        <WesterosMap povs={povs} selected={selected} onSelect={select} showAllTrails={showAllTrails} focusRequest={focus} fitKey={fitKey} />
      </div>
      <aside className="sidebar order-2 flex max-h-[48dvh] shrink-0 flex-col overflow-y-auto md:order-1 md:h-full md:max-h-none md:w-[23rem]">

      {/* Controls */}
      <section className="p-5 pb-4">
        <h1 className="font-display text-lg leading-tight tracking-wide text-[#3b2a14]">Where is everyone?</h1>
        <p className="mt-0.5 text-[13px] leading-snug text-[#5c4a2e]">Where every narrator is, as of the page you&apos;re on.</p>

        <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
          <label className="block">
            <span className="field-label">Book</span>
            <select
              className="field w-full"
              value={bookIndex}
              onChange={(e) => {
                setBookIndex(Number(e.target.value));
                setSelected(null);
              }}
            >
              {BOOKS.map((b, i) => (
                <option key={b.id} value={i}>
                  {i + 1}. {b.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block w-24">
            <span className="field-label">Page</span>
            <input
              className="field w-full text-center text-lg font-semibold"
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="—"
              value={page ?? ""}
              onChange={(e) => setPage(e.target.value)}
            />
          </label>
        </div>

        {!hasData && <p className="mt-3 text-sm italic">Chapter data for this book isn&apos;t loaded yet.</p>}

        {chapter && (
          <div className="mt-3 rounded-md border border-[#6e5a3a]/30 bg-[#fffaf0]/70 p-2.5">
            <div className="flex items-center gap-2">
              <button className="nudge" onClick={() => nudge(-1)} disabled={chapterIndex === 0} aria-label="Earlier chapter">
                ◀
              </button>
              <div className="min-w-0 flex-1 text-center">
                <div className="text-[11px] uppercase tracking-widest text-[#7a6440]">
                  {chapterLabel(bookIndex, chapterIndex!)}
                </div>
                <div className="font-display truncate text-xl tracking-wider" style={{ color: povColor(chapter.pov) }}>
                  {chapter.title.toUpperCase()}
                </div>
                <div className="truncate text-[12px] text-[#5c4a2e]">{currentLoc?.name}</div>
              </div>
              <button className="nudge" onClick={() => nudge(1)} disabled={chapterIndex === book.chapters.length - 1} aria-label="Next chapter">
                ▶
              </button>
            </div>
            <p className="mt-1.5 text-center text-[11.5px] leading-snug text-[#6b5636]">
              {confirmed ? (
                <>✓ Matched to your copy. Future page guesses use this.</>
              ) : (
                <>
                  This is a guess from the page number. If the chapter heading you&apos;re reading says something else, use
                  ◀ ▶ to match it.
                </>
              )}
            </p>
          </div>
        )}

        {page == null && hasData && (
          <p className="mt-3 text-sm text-[#5c4a2e]">Enter the page you&apos;re on. Only chapters up to that point are used, so nothing ahead of you is shown.</p>
        )}

        <div className="mt-3 space-y-1.5 text-[13px]">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="accent-[#7a5c2e]" checked={showAllTrails} onChange={(e) => setShowAllTrails(e.target.checked)} />
            Show everyone&apos;s path so far
          </label>
          {bookIndex > 0 && (
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" className="accent-[#7a5c2e]" checked={includeEarlier} onChange={(e) => setIncludeEarlier(e.target.checked)} />
              Include narrators last seen in earlier books
            </label>
          )}
        </div>

        <button className="mt-2 text-[12px] text-[#7a5c2e] underline decoration-dotted underline-offset-2" onClick={() => setShowEdition((v) => !v)}>
          {showEdition ? "Hide" : "Match"} page numbers to my edition
        </button>
        {showEdition && (
          <div className="mt-2 rounded-md border border-[#6e5a3a]/25 bg-[#fffaf0]/60 p-2.5 text-[12.5px]">
            <p className="mb-2 leading-snug text-[#5c4a2e]">
              Page numbers differ between editions. Enter two pages from your copy and the guesses get much closer. Each time you fix
              a chapter with ◀ ▶, that page is remembered too.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label>
                <span className="field-label">Prologue starts on page</span>
                <input
                  className="field w-full"
                  type="number"
                  value={cal.firstPage}
                  onChange={(e) => updateCal({ firstPage: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                />
              </label>
              <label>
                <span className="field-label">Last chapter ends on page</span>
                <input
                  className="field w-full"
                  type="number"
                  value={cal.lastPage}
                  onChange={(e) => updateCal({ lastPage: Math.max(cal.firstPage + 1, parseInt(e.target.value, 10) || cal.firstPage + 1) })}
                />
              </label>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11.5px] text-[#6b5636]">
              <span>
                {cal.anchors.length} confirmed page{cal.anchors.length === 1 ? "" : "s"}
              </span>
              <button
                className="underline decoration-dotted"
                onClick={() => setCals((c) => ({ ...c, [book.id]: defaultCal(bookIndex) }))}
              >
                Reset for this book
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Narrator list */}
      {povs.length > 0 && (
        <section className="border-t border-[#6e5a3a]/25">
          <button
            className="flex w-full items-center justify-between px-5 py-3 text-left"
            onClick={() => setListOpen((v) => !v)}
            aria-expanded={listOpen}
          >
            <span className="font-display text-sm tracking-wider">Narrators · {povs.length}</span>
            <span className="text-xs text-[#7a6440]">{listOpen ? "hide" : "show"}</span>
          </button>
          {listOpen && (
            <ul className="border-t border-[#6e5a3a]/20 pb-1">
              {povs.map((p) => {
                const l = getLocation(p.loc);
                const isSel = selected === p.pov;
                return (
                  <li key={p.pov}>
                    <button
                      onClick={() => select(isSel ? null : p.pov)}
                      className={`flex w-full items-center gap-3 px-5 py-2 text-left transition-colors hover:bg-[#6e5a3a]/10 ${isSel ? "bg-[#6e5a3a]/15" : ""}`}
                    >
                      <span
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white ring-2 ring-[#fffaf0]"
                        style={{ background: povColor(p.pov), opacity: p.chaptersAgo === null ? 0.6 : 1 }}
                      >
                        {povInitials(p.pov)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-semibold leading-tight">{p.pov}</span>
                        <span className="block truncate text-[12.5px] leading-tight text-[#5c4a2e]">{l.name}</span>
                        <span className="block text-[11px] leading-tight text-[#8a7350]">
                          {p.isCurrent
                            ? "this chapter"
                            : p.chaptersAgo === null
                              ? `last seen in ${BOOKS[p.bookIndex].title}`
                              : `last chapter ${p.chaptersAgo} ago`}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {listOpen && (
            <p className="border-t border-[#6e5a3a]/20 px-4 py-2 text-[11px] leading-snug text-[#7a6440]">
              Each narrator is shown where their latest chapter ended. They may have moved since, off the page.
            </p>
          )}
        </section>
      )}
      </aside>
    </main>
  );
}
