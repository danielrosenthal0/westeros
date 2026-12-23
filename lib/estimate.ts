// Maps a page number in the reader's own copy to a chapter index.
//
// Page numbers differ between editions, so we never pretend to know them.
// Instead: linear interpolation between the first page of the Prologue and the
// last page of the book, refined by "anchors" — whenever the reader confirms
// "on page P I'm in chapter C", that point is remembered and later estimates
// interpolate between confirmed anchors.

export type Anchor = { page: number; chapter: number };

export type Calibration = {
  firstPage: number;
  lastPage: number;
  anchors: Anchor[];
};

export function estimateChapter(page: number, cal: Calibration, chapterCount: number): number {
  const n = chapterCount;
  if (n <= 0) return 0;
  const exact = cal.anchors.find((a) => a.page === page);
  if (exact) return clamp(exact.chapter, 0, n - 1);

  // Control points (page -> fractional chapter position). An anchor means
  // "somewhere inside chapter c", so we place it at c + 0.5.
  const pts: [number, number][] = [[cal.firstPage, 0]];
  const sorted = [...cal.anchors]
    .filter((a) => a.page > cal.firstPage && a.page < cal.lastPage)
    .sort((a, b) => a.page - b.page);
  for (const a of sorted) {
    const prev = pts[pts.length - 1];
    if (a.chapter + 0.5 >= prev[1]) pts.push([a.page, a.chapter + 0.5]);
  }
  pts.push([cal.lastPage + 1, n]);

  if (page <= cal.firstPage) return 0;
  if (page > cal.lastPage) return n - 1;

  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, c0] = pts[i];
    const [p1, c1] = pts[i + 1];
    if (page >= p0 && page < p1) {
      const t = (page - p0) / (p1 - p0);
      return clamp(Math.floor(c0 + t * (c1 - c0)), 0, n - 1);
    }
  }
  return n - 1;
}

/** Record that `page` is inside `chapter`; drops anchors that now contradict it. */
export function addAnchor(cal: Calibration, page: number, chapter: number): Calibration {
  const anchors = cal.anchors.filter(
    (a) => a.page !== page && !(a.page < page && a.chapter > chapter) && !(a.page > page && a.chapter < chapter),
  );
  anchors.push({ page, chapter });
  return { ...cal, anchors };
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}
