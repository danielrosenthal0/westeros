// Map coordinates live in the 1620 x 1000 space (see lib/geo.ts).
// tier 1 = always labelled, tier 2 = labelled when zoomed in, tier 3 = never labelled (seas / vague areas)

export type Location = {
  name: string;
  x: number;
  y: number;
  tier: 1 | 2 | 3;
};

export const LOCATIONS = {
  // Beyond the Wall
  bransCave: { name: "Cave beyond the Wall", x: 290, y: 28, tier: 2 },
  frostfangs: { name: "The Frostfangs", x: 215, y: 78, tier: 2 },
  milkwater: { name: "The Milkwater", x: 258, y: 112, tier: 2 },
  fistOfFirstMen: { name: "Fist of the First Men", x: 305, y: 98, tier: 2 },
  crastersKeep: { name: "Craster's Keep", x: 350, y: 128, tier: 2 },
  whitetree: { name: "Whitetree", x: 305, y: 150, tier: 2 },
  hauntedForest: { name: "The Haunted Forest", x: 372, y: 156, tier: 2 },
  hardhome: { name: "Hardhome", x: 482, y: 108, tier: 2 },

  // The Wall
  greyguard: { name: "Greyguard", x: 272, y: 181, tier: 2 },
  shadowTower: { name: "Shadow Tower", x: 222, y: 182, tier: 2 },
  castleBlack: { name: "Castle Black", x: 330, y: 180, tier: 1 },
  nightfort: { name: "The Nightfort", x: 388, y: 181, tier: 2 },
  eastwatch: { name: "Eastwatch", x: 500, y: 182, tier: 2 },
  molesTown: { name: "Mole's Town", x: 330, y: 196, tier: 2 },
  queenscrown: { name: "Queenscrown", x: 376, y: 212, tier: 2 },

  // The North
  lastHearth: { name: "Last Hearth", x: 424, y: 222, tier: 2 },
  karhold: { name: "Karhold", x: 488, y: 250, tier: 2 },
  dreadfort: { name: "The Dreadfort", x: 452, y: 290, tier: 2 },
  hornwood: { name: "Hornwood", x: 432, y: 330, tier: 2 },
  mountainClans: { name: "Hills of the mountain clans", x: 292, y: 232, tier: 2 },
  winterfell: { name: "Winterfell", x: 305, y: 300, tier: 1 },
  wolfswood: { name: "The Wolfswood", x: 242, y: 282, tier: 2 },
  crofterVillage: { name: "Crofter's village", x: 270, y: 310, tier: 2 },
  kingsroadNorth: { name: "The kingsroad (North)", x: 318, y: 365, tier: 2 },
  deepwoodMotte: { name: "Deepwood Motte", x: 178, y: 262, tier: 2 },
  bearIsland: { name: "Bear Island", x: 124, y: 196, tier: 2 },
  stonyShore: { name: "Stony Shore", x: 118, y: 342, tier: 2 },
  torrhensSquare: { name: "Torrhen's Square", x: 250, y: 345, tier: 2 },
  barrowton: { name: "Barrowton", x: 220, y: 382, tier: 2 },
  whiteHarbor: { name: "White Harbor", x: 388, y: 374, tier: 1 },
  sisterton: { name: "Sisterton", x: 444, y: 424, tier: 2 },
  moatCailin: { name: "Moat Cailin", x: 300, y: 440, tier: 2 },
  greywaterWatch: { name: "Greywater Watch", x: 282, y: 464, tier: 2 },

  // The Riverlands
  theTwins: { name: "The Twins", x: 296, y: 496, tier: 1 },
  seagard: { name: "Seagard", x: 208, y: 502, tier: 2 },
  oldstones: { name: "Oldstones", x: 268, y: 514, tier: 2 },
  raventree: { name: "Raventree Hall", x: 232, y: 532, tier: 2 },
  whisperingWood: { name: "Whispering Wood", x: 262, y: 554, tier: 2 },
  greenFork: { name: "Green Fork", x: 328, y: 532, tier: 2 },
  redFork: { name: "The Red Fork", x: 292, y: 578, tier: 2 },
  riverrun: { name: "Riverrun", x: 240, y: 572, tier: 1 },
  hollowHill: { name: "Hollow Hill", x: 286, y: 598, tier: 2 },
  highHeart: { name: "High Heart", x: 306, y: 580, tier: 2 },
  harrenhal: { name: "Harrenhal", x: 348, y: 604, tier: 1 },
  godsEye: { name: "The Gods Eye", x: 318, y: 630, tier: 2 },
  acornHall: { name: "Acorn Hall", x: 270, y: 612, tier: 2 },
  stoneySept: { name: "Stoney Sept", x: 262, y: 630, tier: 2 },
  innAtCrossroads: { name: "Inn at the Crossroads", x: 388, y: 594, tier: 2 },
  darry: { name: "Darry", x: 392, y: 612, tier: 2 },
  kingsroadRiverlands: { name: "The kingsroad (Riverlands)", x: 402, y: 632, tier: 2 },
  saltpans: { name: "Saltpans", x: 448, y: 552, tier: 2 },
  quietIsle: { name: "The Quiet Isle", x: 434, y: 582, tier: 2 },
  maidenpool: { name: "Maidenpool", x: 448, y: 612, tier: 2 },

  // The Vale
  eyrie: { name: "The Eyrie", x: 444, y: 505, tier: 1 },
  gatesOfMoon: { name: "Gates of the Moon", x: 440, y: 522, tier: 2 },
  bloodyGate: { name: "The Bloody Gate", x: 412, y: 518, tier: 2 },
  highRoad: { name: "The High Road", x: 388, y: 506, tier: 2 },
  runestone: { name: "Runestone", x: 496, y: 476, tier: 2 },
  gulltown: { name: "Gulltown", x: 490, y: 543, tier: 2 },
  fingers: { name: "The Fingers", x: 526, y: 512, tier: 2 },

  // Crownlands
  kingsLanding: { name: "King's Landing", x: 432, y: 666, tier: 1 },
  blackwater: { name: "Blackwater Bay", x: 456, y: 672, tier: 2 },
  rosby: { name: "Rosby", x: 432, y: 650, tier: 2 },
  duskendale: { name: "Duskendale", x: 464, y: 646, tier: 2 },
  crackclaw: { name: "Crackclaw Point", x: 494, y: 620, tier: 2 },
  dragonstone: { name: "Dragonstone", x: 548, y: 640, tier: 1 },
  kingswood: { name: "The Kingswood", x: 470, y: 704, tier: 2 },

  // Iron Islands
  oldWyk: { name: "Old Wyk", x: 112, y: 474, tier: 2 },
  greatWyk: { name: "Great Wyk", x: 80, y: 492, tier: 2 },
  harlaw: { name: "Harlaw", x: 140, y: 500, tier: 2 },
  pyke: { name: "Pyke", x: 108, y: 515, tier: 1 },

  // Westerlands
  goldenTooth: { name: "The Golden Tooth", x: 200, y: 592, tier: 2 },
  casterlyRock: { name: "Casterly Rock", x: 122, y: 620, tier: 1 },
  lannisport: { name: "Lannisport", x: 118, y: 640, tier: 2 },

  // The Reach
  bitterbridge: { name: "Bitterbridge", x: 312, y: 726, tier: 2 },
  shieldIslands: { name: "Shield Islands", x: 86, y: 748, tier: 2 },
  highgarden: { name: "Highgarden", x: 200, y: 790, tier: 1 },
  hornHill: { name: "Horn Hill", x: 216, y: 846, tier: 2 },
  oldtown: { name: "Oldtown", x: 92, y: 872, tier: 1 },
  arbor: { name: "The Arbor", x: 48, y: 926, tier: 2 },

  // Stormlands
  tarth: { name: "Tarth", x: 560, y: 734, tier: 2 },
  stormsEnd: { name: "Storm's End", x: 476, y: 752, tier: 1 },
  rainwood: { name: "The Rainwood", x: 504, y: 792, tier: 2 },
  griffinsRoost: { name: "Griffin's Roost", x: 530, y: 804, tier: 2 },

  // Dorne
  yronwood: { name: "Yronwood", x: 390, y: 876, tier: 2 },
  shandystone: { name: "Shandystone", x: 330, y: 926, tier: 2 },
  greenblood: { name: "The Greenblood", x: 452, y: 896, tier: 2 },
  waterGardens: { name: "Water Gardens", x: 504, y: 920, tier: 2 },
  sunspear: { name: "Sunspear", x: 536, y: 904, tier: 1 },

  // Seas
  shiveringSea: { name: "The Shivering Sea", x: 860, y: 215, tier: 3 },
  narrowSea: { name: "The Narrow Sea", x: 603, y: 580, tier: 3 },
  stepstones: { name: "The Stepstones", x: 587, y: 866, tier: 2 },
  summerSea: { name: "The Summer Sea", x: 740, y: 972, tier: 3 },
  offQarth: { name: "At sea, off Qarth", x: 1380, y: 982, tier: 3 },
  gulfOfGrief: { name: "Gulf of Grief", x: 995, y: 950, tier: 3 },
  slaversBay: { name: "Slaver's Bay", x: 1116, y: 852, tier: 3 },

  // Essos
  braavos: { name: "Braavos", x: 676, y: 416, tier: 1 },
  pentos: { name: "Pentos", x: 664, y: 578, tier: 1 },
  norvos: { name: "Norvos", x: 760, y: 500, tier: 2 },
  qohor: { name: "Qohor", x: 890, y: 500, tier: 2 },
  valyrianRoad: { name: "The Valyrian road", x: 726, y: 610, tier: 2 },
  rhoyne: { name: "On the Rhoyne", x: 796, y: 676, tier: 2 },
  volonTherys: { name: "Volon Therys", x: 808, y: 830, tier: 2 },
  ghoyanDrohe: { name: "Ghoyan Drohe", x: 794, y: 640, tier: 2 },
  chroyane: { name: "Chroyane", x: 802, y: 712, tier: 2 },
  myr: { name: "Myr", x: 684, y: 700, tier: 2 },
  selhorys: { name: "Selhorys", x: 812, y: 790, tier: 2 },
  tyrosh: { name: "Tyrosh", x: 602, y: 810, tier: 2 },
  lys: { name: "Lys", x: 672, y: 874, tier: 2 },
  volantis: { name: "Volantis", x: 790, y: 868, tier: 1 },
  valyria: { name: "Valyria", x: 872, y: 958, tier: 2 },
  dothrakiSea: { name: "The Dothraki Sea", x: 980, y: 575, tier: 2 },
  vaesDothrak: { name: "Vaes Dothrak", x: 1120, y: 500, tier: 1 },
  lhazar: { name: "Lhazar", x: 1196, y: 712, tier: 2 },
  dragonstoneHill: { name: "Drogon's hill", x: 1110, y: 722, tier: 2 },
  redWaste: { name: "The Red Waste", x: 1290, y: 700, tier: 2 },
  vaesTolorro: { name: "Vaes Tolorro", x: 1330, y: 770, tier: 2 },
  meereen: { name: "Meereen", x: 1136, y: 780, tier: 1 },
  yunkai: { name: "Yunkai", x: 1064, y: 834, tier: 2 },
  astapor: { name: "Astapor", x: 1054, y: 884, tier: 2 },
  isleOfCedars: { name: "Isle of Cedars", x: 945, y: 950, tier: 2 },
  qarth: { name: "Qarth", x: 1422, y: 932, tier: 1 },
} satisfies Record<string, Location>;

export type LocationId = keyof typeof LOCATIONS;

export function getLocation(id: string): Location {
  const loc = (LOCATIONS as Record<string, Location>)[id];
  if (!loc) throw new Error(`Unknown location id: ${id}`);
  return loc;
}
