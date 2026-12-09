import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useFonts} from './lib';

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='320' height='320' filter='url(#n)' opacity='0.55'/></svg>"
)}")`;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const OPEN_FRAMES = 36;
export const ZTEST_FRAMES = 429 + OPEN_FRAMES;

type Shot = {src: string; start: number; end: number; z: [number, number]; y: [number, number]};

const SHOTS: Shot[] = [
  {src: 'img/z-stadium.png', start: -12, end: 62, z: [1.02, 1.12], y: [0, -18]},
  {src: 'img/z-figure.png', start: 44, end: 172, z: [1.06, 1.17], y: [12, -22]},
  {src: 'img/z-gold.png', start: 152, end: 246, z: [1.05, 1.16], y: [8, -12]},
  {src: 'img/z-tunnel.png', start: 226, end: 376, z: [1.03, 1.15], y: [8, -10]},
  {src: 'img/z-shoulders.png', start: 356, end: 448, z: [1.04, 1.16], y: [6, -12]},
];

const ShotLayer: React.FC<{shot: Shot; frame: number}> = ({shot, frame}) => {
  const scale = interpolate(frame, [shot.start, shot.end], shot.z, clamp);
  const ty = interpolate(frame, [shot.start, shot.end], shot.y, clamp);
  const op = Math.min(
    interpolate(frame, [shot.start, shot.start + 12], [0, 1], clamp),
    interpolate(frame, [shot.end - 12, shot.end], [1, 0], clamp)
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
          transform: `scale(${scale}) translateY(${ty}px)`,
          filter: 'saturate(0.9) contrast(1.1) brightness(0.9)',
        }}
      />
    </AbsoluteFill>
  );
};

type LineT = {t: string; from: number; to: number; size: number; color?: string; weight?: number; glow?: boolean};

const LINES: LineT[] = [
  {t: 'كاكا', from: 4, to: 46, size: 172, color: '#F7E9C8', glow: true},
  {t: 'الراجل اللي دخل ريال مدريد', from: 34, to: 92, size: 64},
  {t: 'وهو أحسن لاعب في العالم', from: 92, to: 156, size: 64},
  {t: '٢٠٠٧', from: 158, to: 200, size: 148, color: '#E9B75A', glow: true},
  {t: 'خد الكرة الذهبية', from: 200, to: 236, size: 66},
  {t: '٢٠٠٩', from: 236, to: 272, size: 148, color: '#E9B75A', glow: true},
  {t: 'من ميلان للريال', from: 272, to: 308, size: 66},
  {t: '٦٧ مليون يورو', from: 308, to: 370, size: 104, color: '#F7E9C8', glow: true},
  {t: 'تاني أغلى صفقة في التاريخ', from: 370, to: 406, size: 58},
  {t: 'بعد زيدان', from: 406, to: 429, size: 92, color: '#E9B75A', glow: true},
];

const Word: React.FC<{w: string; i: number; frame: number; from: number; color: string}> = ({w, i, frame, from, color}) => {
  const t = frame - (from + i * 3);
  const op = interpolate(t, [0, 7], [0, 1], clamp);
  const ty = interpolate(t, [0, 11], [30, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const blur = interpolate(t, [0, 11], [12, 0], clamp);
  return (
    <span
      style={{
        display: 'inline-block',
        opacity: op,
        transform: `translateY(${ty}px)`,
        filter: `blur(${blur}px)`,
        color,
        margin: '0 0.1em',
      }}
    >
      {w}
    </span>
  );
};

const Line: React.FC<{line: LineT; frame: number}> = ({line, frame}) => {
  const inOp = interpolate(frame, [line.from, line.from + 7], [0, 1], clamp);
  const outOp = line.to >= 429 ? 1 : interpolate(frame, [line.to - 7, line.to], [1, 0], clamp);
  const op = Math.min(inOp, outOp);
  if (op <= 0.001) return null;
  const color = line.color ?? '#EAF0F7';
  const glow = line.glow
    ? `0 0 70px ${color}55, 0 0 26px ${color}33`
    : '0 8px 30px rgba(0,0,0,0.95)';
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 430, opacity: op}}>
      <div
        style={{
          direction: 'rtl',
          fontFamily: 'NotoArabic',
          fontWeight: line.weight ?? 700,
          fontSize: line.size,
          lineHeight: 1.28,
          textAlign: 'center',
          maxWidth: 950,
          color,
          textShadow: `${glow}, 0 6px 24px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.85)`,
        }}
      >
        {line.t.split(' ').map((w, i) => (
          <Word key={i} w={w} i={i} frame={frame} from={line.from} color={color} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Opener: React.FC = () => {
  const f = useCurrentFrame();
  const op = Math.min(
    interpolate(f, [0, 8], [0, 1], clamp),
    interpolate(f, [OPEN_FRAMES - 6, OPEN_FRAMES + 4], [1, 0], clamp)
  );
  const ruleW = interpolate(f, [6, 26], [0, 300], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{backgroundColor: '#04070c', opacity: op, alignItems: 'center', justifyContent: 'center'}}>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at 50% 45%, rgba(233,183,90,0.16), rgba(4,7,12,0) 58%)',
        }}
      />
      <div
        style={{
          direction: 'rtl',
          fontFamily: 'NotoArabic',
          fontWeight: 700,
          fontSize: 58,
          color: '#F7E9C8',
          textAlign: 'center',
          padding: '0 90px',
          textShadow: '0 0 70px rgba(233,183,90,0.35), 0 8px 30px rgba(0,0,0,0.9)',
        }}
      >
        متنساش تصلي علي النبي
      </div>
      <div
        style={{
          height: 2,
          width: ruleW,
          marginTop: 34,
          background: 'linear-gradient(90deg, rgba(233,183,90,0), rgba(233,183,90,0.9), rgba(233,183,90,0))',
        }}
      />
    </AbsoluteFill>
  );
};

const ZBody: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFonts();
  if (!ready) return <AbsoluteFill style={{backgroundColor: '#04070c'}} />;
  const gx = (frame * 47) % 320;
  const gy = (frame * 71) % 320;
  return (
    <AbsoluteFill style={{backgroundColor: '#04070c'}}>
      <Audio src={staticFile('audio/kaka-test-mix.m4a')} />

      {SHOTS.map((s, i) => (
        <ShotLayer key={i} shot={s} frame={frame} />
      ))}

      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 26%, rgba(0,0,0,0.5) 74%, rgba(0,0,0,0.92) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(4,7,12,0.85) 0%, rgba(4,7,12,0) 20%, rgba(4,7,12,0) 52%, rgba(4,7,12,0.94) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 74% 16%, rgba(233,183,90,0.12), transparent 46%)',
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 18% 82%, rgba(58,122,140,0.16), transparent 52%)',
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN,
          backgroundPosition: `${gx}px ${gy}px`,
          opacity: 0.13,
          mixBlendMode: 'overlay',
        }}
      />

      {LINES.map((l, i) => (
        <Line key={i} line={l} frame={frame} />
      ))}

      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 96}}>
        <div
          style={{
            direction: 'rtl',
            fontFamily: 'NotoArabic',
            fontWeight: 700,
            fontSize: 27,
            letterSpacing: 6,
            color: 'rgba(233,183,90,0.55)',
          }}
        >
          ما وراء الأسطورة
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const KakaTest: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#04070c'}}>
      <Opener />
      <Sequence from={OPEN_FRAMES} layout="none">
        <ZBody />
      </Sequence>
    </AbsoluteFill>
  );
};
