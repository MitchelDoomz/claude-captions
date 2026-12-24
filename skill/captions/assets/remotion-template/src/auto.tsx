// AUTO-PAGED styles: work on any transcript with no per-phrase art direction.
// pop / box / single  (Hormozi-style, from the caption-animation skill)
// slideup             (CapCut "Multiple Word Slide Up")
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { T, W, S, yAt, paginate, Token } from "./data";
import { BG, useMs, slideUp } from "./common";

const { fontFamily: MONT } = loadMont("normal", { weights: ["800", "900"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["700"] });

export type Variant = "pop" | "box" | "single";
const EMPH_COLOR = "#FFE45E";
const BOX_COLOR = "#FF4A1C"; // orange; change to your brand colour
const STROKE: React.CSSProperties = { WebkitTextStroke: "12px #000", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,.6)" };

const Word: React.FC<{ token: Token; activeUntil: number; variant: Variant; pageStart: number; emph: boolean }> = ({ token, activeUntil, variant, pageStart, emph }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = pageStart + (frame / fps) * 1000;
  const enter = ((token.startMs - pageStart) / 1000) * fps;
  const p = spring({ frame: frame - enter, fps, config: variant === "single" ? { damping: 9, mass: 0.5 } : { damping: 12, mass: 0.6 } });
  const scale = interpolate(p, [0, 1], [variant === "single" ? 0.45 : 0.6, 1]);
  const opacity = interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const active = nowMs >= token.startMs && nowMs < activeUntil;
  if (variant === "box") {
    const b = spring({ frame: frame - enter, fps, config: { damping: 14, mass: 0.5 } });
    return (
      <span style={{ display: "inline-block", position: "relative", margin: "0 10px", transform: `scale(${scale})`, opacity }}>
        <span style={{ position: "absolute", inset: "-4px -16px", borderRadius: 16, background: BOX_COLOR, opacity: active ? 1 : 0,
          transform: `scale(${active ? interpolate(b, [0, 1], [0.7, 1]) : 1})`, boxShadow: "0 8px 24px rgba(0,0,0,.45)" }} />
        <span style={{ position: "relative", color: "#fff", ...(active ? { textShadow: "0 2px 6px rgba(0,0,0,.35)" } : STROKE) }}>{token.text.replace(/[.,]$/, "")}</span>
      </span>
    );
  }
  const color = variant === "single" ? (emph ? EMPH_COLOR : "#fff") : active ? EMPH_COLOR : "#fff";
  return <span style={{ display: "inline-block", margin: "0 10px", transform: `scale(${scale})`, opacity, color, ...STROKE }}>{token.text.replace(/[.,]$/, "")}</span>;
};

export const AutoCaptions: React.FC<{ variant: Variant; emphasis?: string[] }> = ({ variant, emphasis = [] }) => {
  const { fps } = useVideoConfig();
  const f = (ms: number) => Math.round((ms / 1000) * fps);
  const pages = variant === "single" ? paginate(1, 99999) : paginate(3, 1200);
  const base = variant === "single" ? 124 : 96;
  const emph = new Set(emphasis.map((w) => w.toLowerCase()));
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <BG />
      {pages.map((pg, k) => {
        const chars = pg.idx.map((i) => T[i].text).join(" ").length;
        const fontSize = Math.min(base, Math.floor(950 / (chars * 0.7)));
        return (
          <Sequence key={k} from={f(pg.startMs)} durationInFrames={Math.max(1, f(pg.endMs) - f(pg.startMs))}>
            <div style={{ position: "absolute", left: 0, right: 0, top: yAt(pg.startMs), transform: "translateY(-50%)", display: "flex",
              justifyContent: "center", whiteSpace: "nowrap", fontFamily: MONT, fontWeight: variant === "single" ? 900 : 800, fontSize,
              lineHeight: 1.1, textTransform: "uppercase", letterSpacing: "-0.01em" }}>
              {pg.idx.map((i, j) => (
                <Word key={i} token={T[i]} variant={variant} pageStart={pg.startMs} emph={emph.has(W(i).toLowerCase())}
                  activeUntil={pg.idx[j + 1] !== undefined ? S(pg.idx[j + 1]) : pg.endMs} />
              ))}
            </div>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const SlideUp: React.FC = () => {
  const now = useMs();
  const pages = paginate(5, 1800);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <BG />
      {pages.filter((p) => now >= p.startMs && now < p.endMs).map((p, k) => {
        const chars = p.idx.map((i) => T[i].text).join(" ").length;
        const size = Math.min(70, Math.floor(900 / (chars * 0.5)));
        return (
          <div key={k} style={{ position: "absolute", left: 0, right: 0, top: yAt(p.startMs), transform: "translateY(-50%)", display: "flex",
            justifyContent: "center", alignItems: "flex-end", gap: size * 0.26, whiteSpace: "nowrap", fontFamily: INTER, fontWeight: 700,
            fontSize: size, color: "#fff", letterSpacing: "-0.035em", textShadow: "0 3px 16px rgba(0,0,0,.55)" }}>
            {p.idx.map((i) => <span key={i} style={{ display: "inline-block", ...slideUp(now, S(i), 600) }}>{T[i].text.replace(/[.,]$/, "")}</span>)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
