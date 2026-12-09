import React from 'react';
import {Composition} from 'remotion';
import {Proof} from './Proof';
import {Bread} from './Bread';
import {CatTable} from './CatTable';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Proof" component={Proof} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="Bread" component={Bread} durationInFrames={696} fps={30} width={1080} height={1920} />
      <Composition id="CatTable" component={CatTable} durationInFrames={420} fps={30} width={1080} height={1920} />
    </>
  );
};
