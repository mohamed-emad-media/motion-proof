import React from 'react';
import {Composition} from 'remotion';
import {Proof} from './Proof';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Proof"
      component={Proof}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
