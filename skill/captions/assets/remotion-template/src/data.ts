// Shared data for every caption style. prep.py writes tokens.json + layout.json.
// Claude edits layout.json zones (caption Y per layout segment) after looking at frames.
import tokensJson from "./tokens.json";
import layoutJson from "./layout.json";

export type Token = { text: string; startMs: number; endMs: number };
export type Zone = { from: number; to: number; y: number; note?: string };
export type Layout = {
  fps: number; width: number; height: number; durationInFrames: number;
  cuts: number[];      // ms of scene/layout cuts (pages never cross one)
  zones: Zone[];       // caption centre Y per time range; first match wins
  defaultY: number;
};

export const T = tokensJson as Token[];
export const L = layoutJson as Layout;
export const END_MS = (L.durationInFrames / L.fps) * 1000;

export const W = (i: number) => T[i].text.replace(/[.,!?]$/, "");
export const S = (i: number) => {
  if (!T[i]) throw new Error(`src/pages.ts points at word ${i} but this clip has ${T.length} words. Rewrite pages.ts for this video (see scripts/words.py).`);
  return T[i].startMs;
};
export const yAt = (ms: number) => (L.zones.find((z) => ms >= z.from && ms < z.to)?.y ?? L.defaultY);

export type Page = { startMs: number; endMs: number; idx: number[] };

/** Group word indices into pages: max words, max span, never across a cut or a sentence end. */
export function paginate(maxWords: number, maxSpanMs: number): Page[] {
  const pages: Page[] = [];
  let cur: number[] = [];
  const flush = () => { if (cur.length) pages.push({ startMs: S(cur[0]), endMs: T[cur[cur.length - 1]].endMs, idx: cur }); cur = []; };
  T.forEach((t, i) => {
    if (cur.length) {
      const first = S(cur[0]);
      const crossesCut = L.cuts.some((c) => first < c && t.startMs >= c);
      const sentenceEnd = /[.,!?]$/.test(T[cur[cur.length - 1]].text);
      if (cur.length >= maxWords || t.endMs - first > maxSpanMs || crossesCut || sentenceEnd) flush();
    }
    cur.push(i);
  });
  flush();
  // hold each page until the next starts when the gap is short (no flicker)
  return pages.map((p, k) => {
    const next = pages[k + 1]?.startMs ?? END_MS;
    return { ...p, endMs: next - p.endMs < 600 ? next : p.endMs + 250 };
  });
}
