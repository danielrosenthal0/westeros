# Where is Davos?

A reader's map for *A Song of Ice and Fire*. Pick a book, type the page you're on, and every
point-of-view narrator appears on a map of Westeros and Essos where their latest chapter ended.

**Live site:** https://whereisdavos.vercel.app

> **Spoiler warning:** `lib/data/*.ts` lists every chapter of every book with locations. Don't open those files.
> The app itself only uses chapters up to your page.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## How page → chapter works

Page numbers differ between editions, so the app guesses the chapter from your page by straight-line
interpolation. The big chapter heading it shows (BRAN, ARYA, …) is what you'd see in your book. If it's wrong,
press ◀ / ▶ until it matches; that page is then remembered as an anchor, and later guesses interpolate between
your anchors. You can also enter where the Prologue starts and the last chapter ends in your copy, under
"Match page numbers to my edition". Everything is saved in your browser (localStorage).

## Notes

- A narrator's position is where their **most recent chapter ended**. They may have traveled since.
- Prologue and epilogue narrators show only during their own chapter.
- "Include narrators last seen in earlier books" keeps characters who don't appear in the current book on the map, faded.
- The map is hand-drawn and stylized, not to scale.
- Chapter order and titles were checked against several published chapter lists. Locations come from chapter
  summaries plus memory, and a few are approximate (unnamed villages, journeys between places).
