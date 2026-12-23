// Hand-drawn, stylized geography of Westeros and western/central Essos, drawn from the
// general geography described in the books (not traced from any published map).
// Coordinates: roughly 1620 x 1000, y grows southward.

export type Pt = [number, number];

export const MAP_W = 1580;
export const MAP_H = 1000;

// Clockwise from the far north-west. The far north runs off the top of the map.
const WESTEROS: Pt[] = [
  [-900, -2500], [-80, -700], [40, -250], [60, 0], [75, 60], [95, 110], [118, 150],
  // Bay of Ice
  [150, 165], [175, 180], [176, 200], [160, 220], [138, 228], [115, 234],
  // Sea Dragon Point
  [92, 232], [68, 238], [50, 252], [48, 266], [64, 278], [90, 284],
  // Blazewater Bay, the Stony Shore
  [112, 294], [130, 308], [124, 326], [104, 336], [92, 354], [96, 374], [106, 394],
  // Cape Kraken
  [98, 410], [78, 420], [64, 436], [80, 447], [112, 446],
  // Ironman's Bay and the Neck's west shore
  [150, 452], [182, 462], [200, 478], [196, 496], [182, 514], [166, 530], [150, 548],
  // Riverlands & Westerlands coast
  [138, 570], [124, 596], [112, 618], [104, 636], [110, 658], [120, 684],
  // The Reach, Whispering Sound
  [114, 710], [104, 736], [98, 762], [90, 790], [82, 820], [74, 848], [66, 862], [84, 870],
  [78, 884], [64, 896], [78, 912], [102, 920], [140, 926],
  // Dorne's south coast to the Broken Arm
  [180, 936], [230, 948], [290, 956], [350, 958], [410, 952], [460, 944], [505, 932], [538, 916],
  [562, 898], [572, 884],
  // Sea of Dorne
  [558, 874], [530, 868], [500, 862], [468, 856], [430, 850], [390, 842], [356, 834], [342, 824],
  [362, 816], [400, 812], [440, 808], [480, 806], [515, 808], [546, 816],
  // Cape Wrath, Shipbreaker Bay
  [550, 804], [535, 792], [515, 784], [496, 772], [480, 762], [482, 742], [500, 730], [514, 716],
  // Massey's Hook, Blackwater Bay
  [522, 702], [548, 692], [558, 680], [536, 674], [504, 676], [472, 680], [444, 680], [426, 676],
  [440, 664], [462, 654], [480, 640],
  // Crackclaw Point, Bay of Crabs
  [500, 628], [512, 612], [500, 604], [478, 604], [456, 606], [438, 600], [428, 588], [430, 574],
  [442, 562], [462, 554],
  // The Vale's south coast, the Fingers
  [482, 550], [502, 548], [522, 540], [540, 528], [556, 512], [546, 503], [535, 507], [546, 492],
  [532, 486], [518, 494], [510, 478],
  // The Bite
  [494, 468], [474, 462], [452, 458], [430, 452], [408, 442], [392, 426], [382, 406], [386, 388],
  [402, 374], [424, 362], [450, 356], [472, 348],
  // The North's east coast, Bay of Seals
  [488, 334], [500, 316], [504, 298], [500, 280], [510, 262], [518, 240], [512, 220], [514, 200],
  [506, 184], [496, 170], [480, 158], [472, 140], [486, 120], [500, 106], [520, 88], [540, 60],
  [560, -250], [640, -700], [1100, -2500],
];

// Clockwise from Braavos. The east runs off the right edge.
const ESSOS: Pt[] = [
  [665, 405], [690, 380], [720, 342], [760, 330], [790, 350], [818, 362], [840, 332], [910, 300],
  [1060, 280], [1260, 262], [1460, 270], [1660, 260], [2560, 250], [2560, 900], [1660, 900],
  [1500, 905],
  // Qarth's peninsula and the Jade Gates
  [1460, 915], [1438, 935], [1430, 955], [1410, 968], [1390, 955], [1380, 940], [1340, 945],
  [1290, 940], [1220, 935], [1170, 928], [1138, 912],
  // Slaver's Bay (opens south-west to the Gulf of Grief)
  [1156, 880], [1164, 840], [1158, 810], [1146, 790], [1130, 786], [1110, 796], [1092, 812],
  [1076, 836], [1066, 862], [1064, 890], [1058, 908],
  // Gulf of Grief, the Valyrian peninsula
  [1030, 912], [990, 905], [950, 915], [920, 925], [905, 945], [890, 975], [875, 990], [860, 975],
  [850, 948], [840, 920], [820, 890],
  // Volantis, the Disputed Lands, Myr, Pentos
  [795, 878], [775, 876], [750, 866], [720, 850], [690, 830], [665, 812], [648, 790], [636, 764],
  [644, 740], [660, 722], [672, 700], [660, 684], [648, 668], [654, 640], [660, 612], [652, 588],
  [646, 560], [652, 530], [660, 500], [658, 470], [654, 440], [660, 420],
];

type Island = { pts: Pt[]; seed: number };

function blob(cx: number, cy: number, rx: number, ry: number, n = 9, rot = 0): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    out.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return out;
}

const ISLANDS: Island[] = [
  { pts: blob(124, 196, 12, 10), seed: 11 }, // Bear Island
  { pts: blob(550, 162, 9, 24, 9, 0.35), seed: 12 }, // Skagos
  { pts: blob(88, 462, 7, 6), seed: 17 }, // Orkmont
  { pts: blob(112, 474, 8, 7), seed: 14 }, // Old Wyk
  { pts: blob(132, 470, 5, 4), seed: 13 }, // Blacktyde
  { pts: blob(80, 492, 14, 11), seed: 19 }, // Great Wyk
  { pts: blob(140, 500, 8, 8), seed: 16 }, // Harlaw
  { pts: blob(108, 515, 9, 7), seed: 15 }, // Pyke
  { pts: blob(128, 532, 5, 4), seed: 18 }, // Saltcliffe
  { pts: blob(94, 600, 5, 4), seed: 40 }, // Fair Isle
  { pts: blob(430, 418, 6, 4), seed: 20 }, // the Sisters
  { pts: blob(444, 428, 6, 4), seed: 21 },
  { pts: blob(456, 414, 5, 4), seed: 22 },
  { pts: blob(548, 640, 9, 7), seed: 23 }, // Dragonstone
  { pts: blob(560, 734, 8, 18, 9, 0.6), seed: 24 }, // Tarth
  { pts: blob(48, 926, 14, 10), seed: 25 }, // the Arbor
  { pts: blob(86, 748, 5, 4), seed: 26 }, // Shield Islands
  { pts: blob(80, 738, 4, 3), seed: 27 },
  { pts: blob(573, 878, 6, 4), seed: 28 }, // the Stepstones
  { pts: blob(587, 864, 5, 4), seed: 29 },
  { pts: blob(601, 852, 6, 4), seed: 30 },
  { pts: blob(613, 838, 4, 3), seed: 41 },
  { pts: blob(602, 810, 10, 8), seed: 31 }, // Tyrosh
  { pts: blob(672, 874, 13, 9), seed: 32 }, // Lys
  { pts: blob(945, 950, 12, 8), seed: 33 }, // Isle of Cedars
  { pts: blob(656, 398, 6, 5), seed: 34 }, // Braavos's islands
];

const RIVERS: Pt[][] = [
  [[300, 455], [302, 500], [322, 530], [352, 558], [400, 578]], // Green Fork
  [[258, 505], [290, 530], [330, 556], [400, 578]], // Blue Fork
  [[190, 560], [232, 574], [290, 582], [345, 586], [400, 578]], // Red Fork
  [[400, 578], [428, 586]], // Trident
  [[240, 650], [300, 662], [360, 668], [428, 670]], // Blackwater Rush
  [[380, 740], [320, 746], [260, 770], [200, 792], [150, 776], [104, 750]], // Mander
  [[150, 850], [110, 866], [84, 872]], // Honeywine
  [[360, 300], [374, 340], [390, 384]], // White Knife
  [[360, 872], [420, 890], [470, 902], [520, 920]], // Greenblood
  [[810, 450], [800, 530], [792, 640], [798, 710], [810, 790], [802, 840], [786, 874]], // Rhoyne
  [[1320, 740], [1220, 770], [1140, 788]], // Skahazadhan
  [[230, 50], [262, 96], [300, 140]], // Milkwater
];

const LAKES: Pt[][] = [blob(336, 622, 22, 14, 10), blob(386, 228, 9, 6, 8)]; // Gods Eye, Long Lake

export const WALL: Pt[] = [
  [172, 181], [220, 182], [270, 181], [330, 180], [390, 181], [450, 182], [506, 182],
];

/** Mountain glyph anchors (x, y, size). */
export const MOUNTAINS: [number, number, number][] = [
  // Frostfangs
  [180, 40, 9], [205, 62, 10], [178, 84, 8], [230, 45, 8], [205, 100, 8], [240, 82, 7], [160, 110, 7],
  // Mountains of the Moon
  [395, 485, 8], [420, 475, 9], [450, 488, 8], [410, 505, 7], [470, 505, 7], [430, 530, 7], [460, 528, 6], [395, 525, 6],
  // Red Mountains
  [250, 850, 8], [280, 842, 9], [310, 852, 8], [340, 846, 7], [225, 862, 7],
  // Westerlands hills
  [175, 620, 6], [200, 640, 6], [165, 650, 5],
  // Northern hills
  [280, 240, 6], [300, 256, 5], [430, 250, 5],
  // Essos: Andal hills, Mother of Mountains, Bone Mountains, Ghiscari hills
  [720, 470, 6], [820, 470, 7], [1120, 470, 9], [1145, 485, 7], [1400, 420, 9], [1415, 470, 8],
  [1405, 530, 9], [1420, 600, 8], [1410, 670, 7], [920, 790, 6], [990, 810, 6],
];

export type MapLabel = { text: string; x: number; y: number; size: number; kind: "region" | "sea" | "continent"; rotate?: number };

export const LABELS: MapLabel[] = [
  { text: "BEYOND THE WALL", x: 360, y: 60, size: 11, kind: "region" },
  { text: "THE NORTH", x: 350, y: 258, size: 15, kind: "region" },
  { text: "THE NECK", x: 300, y: 472, size: 8, kind: "region" },
  { text: "IRON ISLANDS", x: 96, y: 552, size: 7, kind: "region" },
  { text: "RIVERLANDS", x: 290, y: 645, size: 9, kind: "region" },
  { text: "THE VALE", x: 470, y: 522, size: 8, kind: "region" },
  { text: "WESTERLANDS", x: 170, y: 678, size: 8, kind: "region" },
  { text: "CROWNLANDS", x: 400, y: 706, size: 8, kind: "region" },
  { text: "THE REACH", x: 250, y: 805, size: 12, kind: "region" },
  { text: "STORMLANDS", x: 468, y: 784, size: 7, kind: "region" },
  { text: "DORNE", x: 410, y: 925, size: 13, kind: "region" },
  { text: "ESSOS", x: 1020, y: 420, size: 32, kind: "continent" },
  { text: "WESTEROS", x: 28, y: 560, size: 18, kind: "continent", rotate: -90 },
  { text: "DOTHRAKI SEA", x: 980, y: 610, size: 12, kind: "region" },
  { text: "RED WASTE", x: 1290, y: 660, size: 11, kind: "region" },
  { text: "LHAZAR", x: 1200, y: 735, size: 8, kind: "region" },
  { text: "FREE CITIES", x: 750, y: 590, size: 9, kind: "region" },
  { text: "The Shivering Sea", x: 940, y: 190, size: 16, kind: "sea" },
  { text: "The Narrow Sea", x: 597, y: 520, size: 13, kind: "sea", rotate: -84 },
  { text: "The Sunset Sea", x: 26, y: 800, size: 12, kind: "sea", rotate: -90 },
  { text: "The Summer Sea", x: 720, y: 985, size: 14, kind: "sea" },
  { text: "Slaver's Bay", x: 1112, y: 872, size: 8, kind: "sea", rotate: -70 },
  { text: "The Bite", x: 450, y: 404, size: 8, kind: "sea" },
  { text: "Bay of Ice", x: 152, y: 214, size: 6, kind: "sea" },
  { text: "Ironman's Bay", x: 160, y: 486, size: 6, kind: "sea" },
  { text: "Blackwater Bay", x: 500, y: 690, size: 6, kind: "sea" },
  { text: "Sea of Dorne", x: 440, y: 832, size: 6, kind: "sea" },
  { text: "Bay of Seals", x: 520, y: 132, size: 6, kind: "sea" },
  { text: "Gulf of Grief", x: 995, y: 958, size: 10, kind: "sea" },
  { text: "Jade Sea", x: 1540, y: 975, size: 12, kind: "sea" },
];

// ---------- path generation ----------

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function displace(a: Pt, b: Pt, depth: number, rough: number, rnd: () => number): Pt[] {
  if (depth === 0) return [];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const off = (rnd() - 0.5) * rough * len;
  const m: Pt = [(a[0] + b[0]) / 2 - (dy / len) * off, (a[1] + b[1]) / 2 + (dx / len) * off];
  return [...displace(a, m, depth - 1, rough, rnd), m, ...displace(m, b, depth - 1, rough, rnd)];
}

/** Fractal-roughen a polyline so coastlines look hand drawn. */
export function roughen(pts: Pt[], closed: boolean, seed: number, rough = 0.35, depth = 3): Pt[] {
  const rnd = mulberry32(seed);
  const out: Pt[] = [];
  const segs = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < segs; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    out.push(a, ...displace(a, b, depth, rough, rnd));
  }
  if (!closed) out.push(pts[pts.length - 1]);
  return out;
}

/** Smooth path through points using quadratic curves between midpoints. */
export function smoothPath(pts: Pt[], closed: boolean): string {
  if (pts.length < 2) return "";
  const f = (n: number) => n.toFixed(1);
  if (!closed) {
    let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += ` Q${f(pts[i][0])},${f(pts[i][1])} ${f(mx)},${f(my)}`;
    }
    const last = pts[pts.length - 1];
    return d + ` L${f(last[0])},${f(last[1])}`;
  }
  const n = pts.length;
  const mid = (i: number): Pt => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const m0 = mid(0);
  let d = `M${f(m0[0])},${f(m0[1])}`;
  for (let i = 1; i <= n; i++) {
    const p = pts[i % n];
    const m = mid(i);
    d += ` Q${f(p[0])},${f(p[1])} ${f(m[0])},${f(m[1])}`;
  }
  return d + "Z";
}

export type MapShapes = {
  land: string[];
  rivers: string[];
  lakes: string[];
  wall: string;
};

export function buildShapes(): MapShapes {
  const land = [
    smoothPath(roughen(WESTEROS, true, 7, 0.28, 3), true),
    smoothPath(roughen(ESSOS, true, 9, 0.28, 3), true),
    ...ISLANDS.map((i) => smoothPath(roughen(i.pts, true, i.seed, 0.4, 2), true)),
  ];
  const rivers = RIVERS.map((r, i) => smoothPath(roughen(r, false, 100 + i, 0.5, 2), false));
  const lakes = LAKES.map((l, i) => smoothPath(roughen(l, true, 200 + i, 0.4, 2), true));
  const wall = smoothPath(WALL, false);
  return { land, rivers, lakes, wall };
}
