import React from "react";
import { Composition, registerRoot } from "remotion";
import { L } from "./data";
import { AutoCaptions, SlideUp } from "./auto";
import { Viral3D, RealEstate } from "./directed";

const base = { durationInFrames: L.durationInFrames, fps: L.fps, width: L.width, height: L.height };

// Composition ids = style ids in references/style-catalog.md
const Root: React.FC = () => (
  <>
    <Composition id="hormozi-pop" component={AutoCaptions} defaultProps={{ variant: "pop" as const, emphasis: [] as string[] }} {...base} />
    <Composition id="active-box" component={AutoCaptions} defaultProps={{ variant: "box" as const, emphasis: [] as string[] }} {...base} />
    <Composition id="single-word" component={AutoCaptions} defaultProps={{ variant: "single" as const, emphasis: [] as string[] }} {...base} />
    <Composition id="slide-up" component={SlideUp} {...base} />
    <Composition id="viral-3d" component={Viral3D} {...base} />
    <Composition id="real-estate" component={RealEstate} {...base} />
  </>
);

registerRoot(Root);
