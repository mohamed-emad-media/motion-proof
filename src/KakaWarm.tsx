import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useFonts} from './lib';

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/></filter><rect width='320' height='320' filter='url(#n)' opacity='0.5'/></svg>"
)}")`;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OPEN = 36;
export const KAKA_WARM_FRAMES = OPEN + 354;

type Shot = {src: string; start: number; end: number; z: [number, number]; x: [number, number]};
type LineT = {t: string; from: number; to: number; size: number; hero: boolean};

const SHOTS: Shot[] = [
  {src: 'img/w-ground.png', start: 0, end: 137, z: [1.02, 1.07], x: [-6, 10]},
  {src: 'img/w-shoulder.png', start: 130, end: 203, z: [1.03, 1.08], x: [10, -8]},
  {src: 'img/w-trophy.png', start: 196, end: 283, z: [1.02, 1.07], x: [-8, 8]},
  {src: 'img/w-city.png', start: 276, end: 354, z: [1.02, 1.06], x: [8, -6]},
];

const LINES: LineT[] = [
  {t: 'كاكا', from: 0, to: 31, size: 104, hero: true},
  {t: 'الراجل اللي دخل ريال مدريد', from: 31, to: 82, size: 62, hero: false},
  {t: 'وهو أحسن لاعب في العالم', from: 82, to: 137, size: 62, hero: false},
  {t: 'في ميلان كان أسطورة', from: 137, to: 203, size: 66, hero: false},
  {t: 'دوري أبطال ٢٠٠٧', from: 203, to: 240, size: 78, hero: true},
  {t: 'وكورة ذهبية ٢٠٠٧', from: 240, to: 283, size: 66, hero: false},
  {t: '٢٠٠٩ · ٦٧ مليون يورو', from: 283, to: 354, size: 84, hero: true},
];

const ShotLayer: React.FC<{shot: Shot; frame: number}> = ({shot, frame}) => {
  const scale = interpolate(frame, [shot.start, shot.end], shot.z, clamp);
  const tx = interpolate(frame, [shot.start, shot.end], shot.x, clamp);
  const op = Math.min(
    interpolate(frame, [shot.start, shot.start + 16], [0, 1], clamp),
    interpolate(frame, [shot.end - 16, shot.end], [1, 0], clamp)
  );
  if (op <= 0.001) return null;
  return (
    <AbsoluteFill style={{opacity: op}}>
      <Img
        src={staticFile(shot.src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale}) translateX(${tx}px)`,
          filter: 'saturate(1.05) contrast(0.96) brightness(1.04) sepia(0.12)',
        }}
      />
    </AbsoluteFill>
  );
};

const Word: React.FC<{w: string; i: number; frame: number; from: number; color: string}> = ({w, i, frame, from, color}) => {
  const t = frame - (from + i * 2);
  const op = interpolate(t, [0, 8], [0, 1], clamp);
  const ty = interpolate(t, [0, 12], [18, 0], {...clamp, easing: Easing.out(Easing.quad)});
  return (
    <span style={{display: 'inline-block', opacity: op, transform: `translateY(${ty}px)`, color, margin: '0 0.1em'}}>
      {w}
    </span>
  );
};

const Line: React.FC<{line: LineT; frame: number}> = ({line, frame}) => {
  const inOp = interpolate(frame, [line.from, line.from + 7], [0, 1], clamp);
  const outOp = line.to >= 354 ? 1 : interpolate(frame, [line.to - 7, line.to], [1, 0], clamp);
  const op = Math.min(inOp, outOp);
  if (op <= 0.001) return null;
  const color = line.hero ? '#FFF3DC' : '#F6EADA';
  const rule = interpolate(frame, [line.from + 2, line.from + 18], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'flex-end', paddingBottom: 400, paddingLeft: 70, paddingRight: 70, opacity: op}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
        <div
          style={{
            direction: 'rtl',
            fontFamily: 'NotoArabic',
            fontWeight: 700,
            fontSize: line.size,
            lineHeight: 1.3,
            textAlign: 'right',
            maxWidth: 900,
            color,
            textShadow: '0 6px 26px rgba(60,35,10,0.75), 0 1px 3px rgba(40,20,0,0.6)',
          }}
        >
          {line.t.split(' ').map((w, i) => (
            <Word key={i} w={w} i={i} frame={frame} from={line.from} color={color} />
          ))}
        </div>
        <div
          style={{
            height: 2,
            width: `${rule * 190}px`,
            marginTop: 18,
            background: 'linear-gradient(270deg, rgba(255,226,170,0.95), rgba(255,226,170,0))',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const Opener: React.FC = () => {
  const f = useCurrentFrame();
  const op = Math.min(
    interpolate(f, [0, 8], [0, 1], clamp),
    interpolate(f, [OPEN - 6, OPEN + 4], [1, 0], clamp)
  );
  const ruleW = interpolate(f, [6, 26], [0, 280], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{backgroundColor: '#F2E4CC', opacity: op, alignItems: 'center', justifyContent: 'center'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.75), rgba(242,228,204,0) 62%)'}} />
      <div
        style={{
          direction: 'rtl',
          fontFamily: 'NotoArabic',
          fontWeight: 700,
          fontSize: 56,
          color: '#4A3312',
          textAlign: 'center',
          padding: '0 90px',
        }}
      >
        متنساش تصلي علي النبي
      </div>
      <div style={{height: 2, width: ruleW, marginTop: 30, background: 'linear-gradient(90deg, rgba(120,84,30,0), rgba(120,84,30,0.85), rgba(120,84,30,0))'}} />
    </AbsoluteFill>
  );
};

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFonts();
  if (!ready) return <AbsoluteFill style={{backgroundColor: '#F2E4CC'}} />;
  const gx = (frame * 31) % 320;
  const gy = (frame * 53) % 320;
  return (
    <AbsoluteFill style={{backgroundColor: '#F2E4CC'}}>
      <Audio src={staticFile('audio/kaka-warm.m4a')} />
      {SHOTS.map((s, i) => (
        <ShotLayer key={i} shot={s} frame={frame} />
      ))}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,238,208,0.35) 0%, rgba(255,238,208,0) 24%, rgba(70,45,15,0) 58%, rgba(60,38,12,0.62) 100%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 82% 12%, rgba(255,214,140,0.42), transparent 46%)', mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 46%, rgba(58,36,10,0.42) 100%)'}} />
      <AbsoluteFill style={{backgroundImage: GRAIN, backgroundPosition: `${gx}px ${gy}px`, opacity: 0.09, mixBlendMode: 'multiply'}} />
      {LINES.map((l, i) => (
        <Line key={i} line={l} frame={frame} />
      ))}
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 92}}>
        <div style={{direction: 'rtl', fontFamily: 'NotoArabic', fontWeight: 700, fontSize: 26, letterSpacing: 6, color: 'rgba(255,244,220,0.72)'}}>
          ما وراء الأسطورة
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const KakaWarm: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#F2E4CC'}}>
    <Opener />
    <Sequence from={OPEN} layout="none">
      <Body />
    </Sequence>
  </AbsoluteFill>
);
