import React from "react";
import { Composition, registerRoot } from "remotion";
import data from "./data.json";
import { AgizKontrol, Katman, Video } from "./Karakter";

const Root: React.FC = () => (
  <>
    <Composition id="video" component={Video} width={1080} height={1920} fps={30} durationInFrames={data.frames} />
    <Composition id="katman" component={Katman} width={1080} height={1920} fps={30} durationInFrames={data.frames} />
    <Composition id="agiz" component={AgizKontrol} width={1800} height={1040} fps={30} durationInFrames={1} />
  </>
);
registerRoot(Root);
