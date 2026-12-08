import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';

export const W = 1080;
export const H = 1920;

export const ar = (n: number | string) =>
  String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

export const useFonts = () => {
  const [handle] = useState(() => delayRender('load-arabic-fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const defs = [
      {name: 'NotoArabic', file: 'fonts/NotoSansArabic-Bold.ttf', weight: '700'},
      {name: 'KufiBlack', file: 'fonts/NotoKufiArabic-Black.ttf', weight: '900'},
    ];
    Promise.all(
      defs.map((d) => {
        const f = new FontFace(d.name, `url(${staticFile(d.file)})`, {weight: d.weight as any});
        return f.load().then((loaded) => document.fonts.add(loaded));
      })
    )
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready;
};

export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Background: React.FC<{frame: number; frames: number}> = ({frame, frames}) => {
  const a = Math.sin(frame / 50) * 150;
  const b = Math.cos(frame / 65) * 170;
  const hue = (frame / frames) * 70;
  return (
    <AbsoluteFill style={{backgroundColor: '#05060f'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${50 + a / 12}% ${26 + b / 30}%, hsla(${250 + hue}, 85%, 58%, 0.42), transparent 56%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${46 - a / 14}% ${76 - b / 40}%, hsla(${175 + hue}, 90%, 52%, 0.34), transparent 58%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.82) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const Particles: React.FC<{frame: number; count?: number}> = ({frame, count = 55}) => (
  <AbsoluteFill>
    {new Array(count).fill(0).map((_, i) => {
      const x = rand(i) * W;
      const speed = 0.4 + rand(i + 7) * 1.8;
      const drift = Math.sin((frame + i * 20) / 45) * 16;
      const y = H + 120 - ((frame * speed + rand(i + 3) * (H + 240)) % (H + 240));
      const size = 3 + rand(i + 11) * 6;
      const twinkle = 0.2 + 0.8 * Math.abs(Math.sin((frame + i * 13) / 24));
      const gold = i % 4 === 0;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x + drift,
            top: y,
            width: size,
            height: size,
            borderRadius: '50%',
            backgroundColor: gold ? '#ffd166' : '#7fe7ff',
            opacity: twinkle * 0.8,
            boxShadow: `0 0 ${size * 3}px ${gold ? '#ffd166' : '#7fe7ff'}`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);
