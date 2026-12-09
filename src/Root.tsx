import React from 'react';
import {Composition} from 'remotion';
import {Proof} from './Proof';
import {Bread} from './Bread';
import {CatTable} from './CatTable';
import {Kaka, Isco, Kroos} from './Legends';
import {KakaTest, ZTEST_FRAMES} from './ZTest';
import {KakaFilm, KAKA_FRAMES, IscoFilm, ISCO_FRAMES, KroosFilm, KROOS_FRAMES} from './Films';
import {KakaWarm, KAKA_WARM_FRAMES} from './KakaWarm';
import {KakaStory} from './KakaStory';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Proof" component={Proof} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="Bread" component={Bread} durationInFrames={696} fps={30} width={1080} height={1920} />
      <Composition id="CatTable" component={CatTable} durationInFrames={420} fps={30} width={1080} height={1920} />
      <Composition id="Kaka" component={Kaka} durationInFrames={1500} fps={30} width={1080} height={1920} />
      <Composition id="Isco" component={Isco} durationInFrames={1560} fps={30} width={1080} height={1920} />
      <Composition id="Kroos" component={Kroos} durationInFrames={1620} fps={30} width={1080} height={1920} />
      <Composition id="KakaTest" component={KakaTest} durationInFrames={ZTEST_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KakaFilm" component={KakaFilm} durationInFrames={KAKA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="IscoFilm" component={IscoFilm} durationInFrames={ISCO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KroosFilm" component={KroosFilm} durationInFrames={KROOS_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KakaWarm" component={KakaWarm} durationInFrames={KAKA_WARM_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KakaStory" component={KakaStory} durationInFrames={1509} fps={30} width={1080} height={1920} />
    </>
  );
};
