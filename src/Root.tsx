import React from 'react';
import {Composition} from 'remotion';
import {Proof} from './Proof';
import {Bread} from './Bread';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Proof" component={Proof} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="Bread" component={Bread} durationInFrames={696} fps={30} width={1080} height={1920} />
    </>
  );
};
