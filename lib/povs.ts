// Visual identity for each POV character. Colors loosely follow house colors,
// nudged apart so markers stay distinguishable.

const COLORS: Record<string, string> = {
  "Eddard Stark": "#4b5d73",
  "Catelyn Stark": "#2f7d8c",
  "Jon Snow": "#1f2937",
  "Bran Stark": "#5b7f3a",
  "Arya Stark": "#7a5c99",
  "Sansa Stark": "#c0577d",
  "Tyrion Lannister": "#b8860b",
  "Jaime Lannister": "#d4a017",
  "Cersei Lannister": "#a3192f",
  "Kevan Lannister": "#8a6d1f",
  "Daenerys Targaryen": "#c0392b",
  "Theon Greyjoy": "#2c6e63",
  "Asha Greyjoy": "#3c8f7a",
  "Aeron Greyjoy": "#245a76",
  "Victarion Greyjoy": "#1e4d5c",
  "Davos Seaworth": "#6b5b3e",
  "Samwell Tarly": "#3a8a4f",
  "Brienne of Tarth": "#2a5db0",
  "Areo Hotah": "#d35400",
  "Arys Oakheart": "#7f8c8d",
  "Arianne Martell": "#e67e22",
  "Quentyn Martell": "#c46a1b",
  "Jon Connington": "#9b3d3d",
  "Barristan Selmy": "#95a5a6",
  Melisandre: "#e74c3c",
};

const FALLBACK = ["#6d4c41", "#455a64", "#7b1fa2", "#00796b", "#5d4037", "#37474f", "#8e24aa"];

export function povColor(pov: string): string {
  if (COLORS[pov]) return COLORS[pov];
  let h = 0;
  for (const c of pov) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return FALLBACK[h % FALLBACK.length];
}

export function povInitials(pov: string): string {
  const parts = pov.replace(/^Maester /, "").split(/\s+/).filter((p) => !["of", "the"].includes(p.toLowerCase()));
  if (parts.length === 1) return parts[0].slice(0, 2);
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function povShortName(pov: string): string {
  if (pov === "Daenerys Targaryen") return "Daenerys";
  if (pov === "Brienne of Tarth") return "Brienne";
  if (pov === "Maester Cressen") return "Cressen";
  if (pov === "Jon Connington") return "Connington";
  return pov.split(" ")[0];
}

/** Chapters titled "Prologue"/"Epilogue" are told by one-off narrators. */
export function isOneOff(title: string): boolean {
  return title === "Prologue" || title === "Epilogue";
}
