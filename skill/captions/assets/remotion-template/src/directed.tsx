// ART-DIRECTED styles: Claude lays out every phrase by hand in pages.ts (like splitting captions in CapCut).
//  Viral3D    - CapCut "3D Viral Text": stacked words, sizes up/down, yellow power word, zoom-in 0.3s, 3D tilt + glow
//  RealEstate - CapCut "Real Estate Captions": giant power word BEHIND the speaker (needs cutout), small stacked words in front
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { loadFont as loadCond } from "@remotion/google-fonts/RobotoCondensed";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { W, S } from "./data";
import { BG, Subject, useMs, slideUp, zoomIn } from "./common";
import { STACKS, RE_PAGES } from "./pages";

const { fontFamily: COND } = loadCond("normal", { weights: ["800"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "800", "900"] });
const { fontFamily: INTER_I } = loadInter("italic", { weights: ["900"] });
const { fontFamily: PLAYFAIR } = loadPlayfair("italic", { weights: ["700"] });

const vis = (now: number, a: number, b: number) => now >= a && now < b;

// ---------------- 3D VIRAL TEXT
const YEL = "#FFE100";
const ZoomWord: React.FC<{ i: number; size: number; yellow?: boolean }> = ({ i, size, yellow }) => {
  const p = zoomIn(useMs(), S(i));
  const glow = yellow ? "rgba(255,225,0,.55)" : "rgba(255,255,255,.55)";
  return (
    <span style={{ display: "inline-block", marginRight: size * 0.16, transform: `scale(${p})`, opacity: p > 0 ? 1 : 0,
      color: yellow ? YEL : "#fff", fontSize: size,
      textShadow: `0 0 ${size * 0.12}px ${glow}, 0 0 ${size * 0.3}px ${glow}, 0 ${size * 0.04}px ${size * 0.08}px rgba(0,0,0,.55)` }}>{W(i)}</span>
  );
};

export const Viral3D: React.FC = () => {
  const now = useMs();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <BG />
      <AbsoluteFill style={{ perspective: 1400 }}>
        {STACKS.filter((s) => vis(now, s.from, s.to)).map((s, k) => (
          <div key={k} style={{ position: "absolute", left: s.x, top: s.y, transformStyle: "preserve-3d",
            transform: `translate(-50%,-50%) rotateY(${s.rot > 0 ? -16 : 16}deg) rotateX(6deg) rotateZ(${s.rot}deg)`,
            fontFamily: COND, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 0.84,
            display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap" }}>
            {s.lines.map((l, j) => (
              <div key={j} style={{ transform: `translateX(${l.indent ?? 0}px)` }}>
                {l.words.map((i) => <ZoomWord key={i} i={i} size={l.size} yellow={l.yellow} />)}
              </div>
            ))}
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- REAL ESTATE CAPTIONS
const CYAN = "#3FE6EE";
export const RealEstate: React.FC = () => {
  const now = useMs();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pages = RE_PAGES.filter((p) => vis(now, p.from, p.to));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <BG />
      {pages.map((p, k) => p.power && now >= p.power.at && (
        <div key={"p" + k} style={{ position: "absolute", left: 0, right: 0, top: p.power.y,
          transform: `translateY(-50%) scale(${interpolate(spring({ frame: frame - Math.round((p.power.at / 1000) * fps), fps, config: { damping: 200 } }), [0, 1], [1.12, 1])})`,
          textAlign: "center", whiteSpace: "nowrap", fontFamily: INTER_I, fontStyle: "italic", fontWeight: 900, fontSize: p.power.size,
          letterSpacing: "-0.055em", lineHeight: 1,
          backgroundImage: `repeating-linear-gradient(180deg, ${p.power.color ?? CYAN} 0 7px, ${p.power.color2 ?? "#2CCBD6"} 7px 10px)`,
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          opacity: interpolate(now, [p.power.at, p.power.at + 160], [0, 1], { extrapolateRight: "clamp" }),
          filter: "drop-shadow(0 6px 22px rgba(0,0,0,.35))" }}>{W(p.power.i)}</div>
      ))}
      <Subject />
      {pages.map((p, k) => p.accent && (
        <div key={"a" + k} style={{ position: "absolute", left: 0, right: 0, top: p.accent.y, textAlign: "center", whiteSpace: "nowrap",
          fontFamily: PLAYFAIR, fontStyle: "italic", fontWeight: 700, fontSize: p.accent.size, color: "#D9D3B0", letterSpacing: "-0.02em",
          textShadow: "0 4px 18px rgba(0,0,0,.55)", opacity: slideUp(now, S(p.accent.words[0]), 500).opacity,
          transform: `translateY(-50%) ${slideUp(now, S(p.accent.words[0]), 500).transform}` }}>{p.accent.words.map(W).join(" ")}</div>
      ))}
      {pages.map((p, k) => (
        <div key={"s" + k} style={{ position: "absolute", left: p.small.x, top: p.small.y, display: "flex", flexDirection: "column", lineHeight: 0.95 }}>
          {p.small.rows.map((r, j) => (
            <div key={j} style={{ display: "flex", gap: r.size * 0.22, marginLeft: r.indent ?? 0, marginTop: r.mt ?? 0, whiteSpace: "nowrap" }}>
              {r.words.map((i) => (
                <span key={i} style={{ display: "inline-block", fontFamily: INTER, fontWeight: r.weight ?? 600, fontSize: r.size, color: "#fff",
                  letterSpacing: "-0.03em", textShadow: "0 3px 14px rgba(0,0,0,.6)", ...slideUp(now, S(i), 450) }}>{W(i)}</span>
              ))}
            </div>
          ))}
        </div>
      ))}
    </AbsoluteFill>
  );
};
