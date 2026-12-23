import type { LocationId } from "./locations";

/** [chapter heading as printed, POV character, location id at end of chapter] */
export type RawChapter = [title: string, pov: string, loc: LocationId];

export type Chapter = {
  index: number;
  title: string;
  pov: string;
  loc: LocationId;
};

export type Book = {
  id: string;
  title: string;
  short: string;
  chapters: Chapter[];
  /** Rough defaults for the US Bantam mass-market paperback. Users can override. */
  defaultFirstPage: number;
  defaultLastPage: number;
};
