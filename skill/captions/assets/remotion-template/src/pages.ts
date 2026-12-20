// PER-VIDEO ART DIRECTION for Viral3D + RealEstate. Rewrite for every new video.
// Numbers are word indices into tokens.json (print them with: python3 scripts/words.py <workdir>).
// Times are ms. Coordinates are 1080x1920. Keep every element clear of the face, on-screen graphics and the bottom ~280px.
//
// WORKED EXAMPLE from a real 10-second teaser. Replace it for your clip; the word indices will not match your video.
// Layout of that clip: full-face 0-1042ms, split screen 1042-5458ms (graphic on top, head in lower panel), full-face after.

export type Line = { words: number[]; size: number; yellow?: boolean; indent?: number };
export type Stack = { from: number; to: number; x: number; y: number; rot: number; lines: Line[] };

export type Row = { words: number[]; size: number; weight?: number; indent?: number; mt?: number };
export type REPage = {
  from: number; to: number;
  power?: { i: number; at: number; y: number; size: number; color?: string; color2?: string }; // BEHIND speaker: put it at the TOP of the head
  accent?: { words: number[]; y: number; size: number };                                    // serif italic, in front
  small: { x: number; y: number; rows: Row[] };                                               // stacked support words, in front
};

// 3D Viral Text: one stack per phrase, alternate rot sign, one yellow power word per stack.
export const STACKS: Stack[] = [
  { from: 0, to: 1042, x: 540, y: 1190, rot: -7, lines: [{ words: [0, 1], size: 92, indent: -140 }, { words: [2], size: 190, yellow: true }] },
  { from: 1042, to: 2720, x: 215, y: 1250, rot: -9, lines: [{ words: [3, 4], size: 70, indent: -30 }, { words: [5], size: 118, yellow: true }, { words: [6, 7], size: 76, indent: 40 }] },
  { from: 2720, to: 5458, x: 215, y: 1260, rot: 7, lines: [{ words: [8], size: 86, yellow: true }, { words: [9], size: 50, indent: -110 }, { words: [10], size: 74 }, { words: [11, 12, 13], size: 44, indent: 20 }] },
  { from: 5458, to: 7560, x: 540, y: 1190, rot: -6, lines: [{ words: [14, 15], size: 80, indent: -150 }, { words: [16], size: 180, yellow: true }, { words: [17, 18, 19, 20, 21], size: 58, indent: 60 }] },
  { from: 7560, to: 10000, x: 540, y: 1185, rot: 6, lines: [{ words: [22, 23], size: 64, indent: -170 }, { words: [24], size: 150, yellow: true }, { words: [25, 26, 27], size: 54, indent: 40 }, { words: [28], size: 96, indent: 150 }] },
];

// Real Estate: power word fades/settles in at its own word time ("at").
export const RE_PAGES: REPage[] = [
  { from: 0, to: 1042, power: { i: 2, at: 580, y: 175, size: 210 },
    small: { x: 120, y: 1080, rows: [{ words: [0], size: 44 }, { words: [1], size: 96, weight: 800, indent: 30 }] } },
  { from: 1042, to: 2720,
    small: { x: 90, y: 1090, rows: [{ words: [3, 4], size: 46 }, { words: [5], size: 92, weight: 800, indent: -6 }, { words: [6, 7], size: 52, indent: 50 }] } },
  { from: 2720, to: 4460, power: { i: 8, at: 2720, y: 1005, size: 175 },
    small: { x: 90, y: 1300, rows: [{ words: [9], size: 42 }, { words: [10], size: 78, weight: 800, indent: 24 }] } },
  { from: 4460, to: 5458, accent: { words: [12, 13], y: 1005, size: 104 },
    small: { x: 90, y: 1300, rows: [{ words: [11], size: 52 }] } },
  { from: 5458, to: 7560, power: { i: 16, at: 6120, y: 190, size: 320 },
    small: { x: 110, y: 1070, rows: [{ words: [14, 15], size: 76, weight: 800 }, { words: [17, 18, 19, 20], size: 40, indent: 10 }, { words: [21], size: 92, weight: 800, indent: 60 }] } },
  { from: 7560, to: 10000, power: { i: 24, at: 8280, y: 185, size: 300 }, accent: { words: [25, 26, 27], y: 1170, size: 88 },
    small: { x: 110, y: 1040, rows: [{ words: [22, 23], size: 44 }, { words: [28], size: 104, weight: 900, indent: 600, mt: 150 }] } },
];
