import React from "react";
import { OffthreadVideo, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { L } from "./data";

export const useMs = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (frame / fps) * 1000;
};

export const BG: React.FC = () => <OffthreadVideo src={staticFile("clip.mp4")} />;

/** Speaker cut-out (alpha PNG sequence from scripts/cutout.sh). Layer text BEFORE this to put it behind the speaker. */
export const Subject: React.FC = () => {
  const f = Math.min(L.durationInFrames - 1, useCurrentFrame());
  return <Img src={staticFile(`subj/${String(f).padStart(5, "0")}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};

/** CapCut "slide up": fade + rise, ease-out. */
export const slideUp = (now: number, start: number, dur = 600, dist = 38) => {
  const p = interpolate(now, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return { opacity: interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }), transform: `translateY(${(1 - p) * dist}px)` };
};

/** CapCut "zoom in": scale 0 -> 1 with back-overshoot. */
export const zoomIn = (now: number, start: number, dur = 300) =>
  interpolate(now, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
