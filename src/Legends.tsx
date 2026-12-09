import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ar, useFonts} from './lib';

/* ------------------------------------------------------------------ *
 * «ما وراء الأسطورة» — نفس الباب، تلات نهايات
 * Kaká (2009-2013) · Isco (2013-2022) · Kroos (2014-2024)
 * Dark cinematic kinetic typography, drawn entirely in code.
 * ------------------------------------------------------------------ */

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const GOLD = '#E9B75A';
const GOLD_DIM = '#A9843C';
const STEEL = '#8FA0B4';
const WHITE = '#F2F3F5';
const RED = '#B3231F';

const SECTIONS = [0, 135, 450, 780, 1140, 1440];

type Line = {t: string; size: number; delay: number; color?: string; weight?: number; track?: number};
type Beat = {in: number; out: number; lines: Line[]; center?: boolean};

const BEATS: Beat[] = [
  {
    in: 14,
    out: 134,
    lines: [
      {t: 'تلاتة دخلوا', size: 118, delay: 0},
      {t: 'من نفس الباب', size: 118, delay: 26, color: GOLD},
      {t: 'سانتياجو بيرنابيو', size: 44, delay: 62, color: STEEL, track: 6},
    ],
  },
  {
    in: 148,
    out: 448,
    lines: [
      {t: '٢٠٠٩', size: 200, delay: 0, color: GOLD, weight: 700},
      {t: 'كاكا جه وهو أحسن لاعب في العالم', size: 70, delay: 22},
      {t: 'الكورة الذهبية ٢٠٠٧', size: 52, delay: 56, color: STEEL},
      {t: '٨٥ ماتش في الليجا · ٢٣ هدف', size: 60, delay: 104},
      {t: 'ومشي ٢٠١٣', size: 88, delay: 168, color: GOLD},
    ],
  },
  {
    in: 462,
    out: 778,
    lines: [
      {t: '٢٠١٣', size: 200, delay: 0, color: GOLD, weight: 700},
      {t: 'إيسكو.. جاي من مالاجا وعمره ٢١ سنة', size: 60, delay: 22},
      {t: '٣٥٣ ماتش', size: 108, delay: 78},
      {t: '١٩ بطولة · منهم ٥ دوري أبطال', size: 56, delay: 120, color: STEEL},
      {t: '٩ سنين.. ومشي ٢٠٢٢', size: 80, delay: 186, color: GOLD},
    ],
  },
  {
    in: 792,
    out: 1138,
    lines: [
      {t: '٢٠١٤', size: 200, delay: 0, color: GOLD, weight: 700},
      {t: 'كروس جه من بايرن', size: 78, delay: 22},
      {t: '١٠ سنين · ٤٦٥ ماتش', size: 92, delay: 74},
      {t: '٢٣ بطولة', size: 92, delay: 122},
      {t: 'وفي آخر ماتش ليه.. رفع دوري الأبطال السادس', size: 52, delay: 176, color: STEEL},
      {t: 'ومشي', size: 112, delay: 258, color: GOLD},
    ],
  },
  {
    in: 1152,
    out: 1440,
    center: true,
    lines: [
      {t: 'نفس الباب', size: 118, delay: 0},
      {t: 'تلات نهايات', size: 150, delay: 34, color: GOLD, weight: 700},
      {t: 'متنساش تتابعني وقولي عايز القصة الجاية عن مين', size: 44, delay: 132, color: STEEL},
    ],
  },
];

// No shirt numbers: the numbers worn at Madrid are not confirmed for all three,
// and a wrong number on a shirt is a factual error a fan would catch instantly.
const JERSEYS = [
  {from: 0, to: 460, tint: GOLD},
  {from: 460, to: 790, tint: STEEL},
  {from: 790, to: 1150, tint: GOLD},
];

const Reveal: React.FC<{
  frame: number;
  at: number;
  dur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({frame, at, dur = 22, children, style}) => {
  const p = interpolate(frame, [at, at + dur], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  if (frame < at - 1) return null;
  return (
    <div
      style={{
        clipPath: `inset(${(1 - p) * 100}% 0% ${0}% 0%)`,
        transform: `translateY(${(1 - p) * 26}px)`,
        opacity: p,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Backdrop: React.FC<{frame: number}> = ({frame}) => {
  const drift = Math.sin(frame / 190) * 26;
  const beams = [
    {x: 150, w: 150, a: 0.30, sp: 0.0009},
    {x: 430, w: 200, a: 0.38, sp: -0.0006},
    {x: 780, w: 170, a: 0.27, sp: 0.0007},
    {x: 980, w: 120, a: 0.22, sp: -0.0011},
  ];
  const crowd = Array.from({length: 150}, (_, i) => {
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const r = seed - Math.floor(seed);
    const r2 = Math.abs(Math.sin(i * 78.233)) % 1;
    const x = 40 + r * 1000;
    const y = 1452 + r2 * 78;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / (14 + (i % 9) * 6) + i));
    return {x, y, o: 0.12 + 0.42 * tw, r: 1.5 + (i % 3) * 0.9};
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(120% 78% at 50% 0%, #131C26 0%, #0A0E14 42%, #05070A 100%)',
        }}
      />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="shirtGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#20262F" />
            <stop offset="55%" stopColor="#141920" />
            <stop offset="100%" stopColor="#0A0D11" />
          </linearGradient>
          <radialGradient id="lamp">
            <stop offset="0%" stopColor="#FFF0CF" stopOpacity={0.85} />
            <stop offset="30%" stopColor="#FFDFA8" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#FFDFA8" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="beamGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE3B0" stopOpacity={1} />
            <stop offset="55%" stopColor="#FFE3B0" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#FFE3B0" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="pitchGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#12211C" stopOpacity={0.98} />
            <stop offset="100%" stopColor="#050807" stopOpacity={1} />
          </linearGradient>
          <radialGradient id="halo">
            <stop offset="0%" stopColor="#FFCF86" stopOpacity={0.16} />
            <stop offset="55%" stopColor="#FFCF86" stopOpacity={0.05} />
            <stop offset="100%" stopColor="#FFCF86" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="floorGlow">
            <stop offset="0%" stopColor="#D9A85A" stopOpacity={0.20} />
            <stop offset="100%" stopColor="#D9A85A" stopOpacity={0} />
          </radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="26" /></filter>
          <filter id="beamBlur" x="-40%" y="-20%" width="180%" height="160%"><feGaussianBlur stdDeviation="22" /></filter>
        </defs>

        {/* floodlight beams */}
        <g transform={`translate(${drift} 0)`} filter="url(#beamBlur)">
          {beams.map((b, i) => (
            <g key={i} transform={`rotate(${Math.sin(frame * b.sp + i) * 3.2} ${b.x} 0)`}>
              <polygon
                points={`${b.x},0 ${b.x + b.w},0 ${b.x + b.w * 2.6},1330 ${b.x - b.w * 1.1},1330`}
                fill="url(#beamGrad)"
                opacity={b.a}
              />
            </g>
          ))}
        </g>

        {/* floodlight sources */}
        <ellipse cx={300} cy={-40} rx={330} ry={260} fill="url(#lamp)" opacity={0.55} />
        <ellipse cx={800} cy={-60} rx={360} ry={280} fill="url(#lamp)" opacity={0.45} />

        {/* light shaft behind the figure */}
        <polygon points="500,0 580,0 640,1560 440,1560" fill="url(#beamGrad)" opacity={0.22} filter="url(#beamBlur)" />

        {/* stadium bowl + crowd */}
        <path
          d="M -60 1470 C 200 1360 880 1360 1140 1470 L 1140 1920 L -60 1920 Z"
          fill="#0A0D11"
        />
        {crowd.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r={c.r} fill="#FFE0A8" opacity={c.o} />
        ))}

        {/* pitch */}
        <path d="M -40 1650 C 300 1588 780 1588 1120 1650 L 1120 1920 L -40 1920 Z" fill="url(#pitchGrad)" />
        <ellipse cx={540} cy={1180} rx={430} ry={430} fill="url(#halo)" />
        <ellipse cx={540} cy={1700} rx={520} ry={130} fill="url(#floorGlow)" />
        <path
          d="M 200 1680 C 380 1636 700 1636 880 1680"
          stroke="#C9D6C8"
          strokeWidth={3}
          fill="none"
          opacity={0.16}
        />
        <path d="M 540 1640 L 540 1920" stroke="#C9D6C8" strokeWidth={3} opacity={0.08} />

        {/* drifting dust */}
        {Array.from({length: 46}, (_, i) => {
          const s = Math.abs(Math.sin(i * 34.17)) % 1;
          const x = 40 + s * 1000 + Math.sin(frame / 60 + i) * 14;
          const y = 1750 - ((frame * (0.35 + (i % 5) * 0.14) + i * 130) % 1700);
          return <circle key={`d${i}`} cx={x} cy={y} r={1.4 + (i % 3)} fill="#FFEFD0" opacity={0.10 + (i % 4) * 0.05} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Jersey: React.FC<{
  tint: string;
  frame: number;
  appear: number;
  exit: number;
  scale?: number;
  offsetX?: number;
}> = ({tint, frame, appear, exit, scale = 1, offsetX = 0}) => {
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - appear, fps, config: {damping: 18, stiffness: 52, mass: 1.2}});
  const fade = interpolate(frame, [exit - 14, exit], [1, 0], CLAMP);
  const rise = interpolate(s, [0, 1], [130, 0], CLAMP);
  const breathe = 1 + Math.sin(frame / 88) * 0.007;
  if (frame < appear - 1) return null;
  const sc = scale * breathe;
  return (
    <g
      transform={`translate(${540 + offsetX} 1660) scale(${sc}) translate(${-540} ${-1660 + rise})`}
      opacity={fade}
      mask="url(#hemMask)"
    >
      {/* contact shadow */}
      <ellipse cx={540} cy={1662} rx={250} ry={40} fill="#000000" opacity={0.62} />
      {/* head and neck, seen from behind */}
      <ellipse cx={540} cy={898} rx={60} ry={72} fill="#0C0F13" />
      <rect x={516} y={948} width={48} height={58} fill="#0C0F13" />
      {/* shirt */}
      <path
        d="M 410 1012 C 452 988 628 988 670 1012 L 748 1084 L 722 1218 L 678 1202 L 674 1488 C 632 1532 448 1532 406 1488 L 402 1202 L 358 1218 L 332 1084 Z"
        fill="url(#shirtGrad)"
        stroke="#2C333C"
        strokeWidth={3}
      />
      {/* sleeves shading */}
      <path d="M 410 1012 L 332 1084 L 358 1218 L 402 1202 Z" fill="#0A0D11" opacity={0.55} />
      <path d="M 670 1012 L 748 1084 L 722 1218 L 678 1202 Z" fill="#0A0D11" opacity={0.55} />
      {/* collar */}
      <path d="M 486 1000 C 508 1030 572 1030 594 1000" stroke="#333B45" strokeWidth={5} fill="none" />
      {/* back crease */}
      <path d="M 540 1050 L 540 1470" stroke="#20262E" strokeWidth={4} opacity={0.9} />
      {/* rim light on the lit side */}
      <path
        d="M 410 1012 C 452 988 528 984 540 984"
        stroke={tint}
        strokeWidth={7}
        fill="none"
        opacity={0.9}
        filter="url(#rim)"
      />
      <path
        d="M 406 1488 L 402 1202 L 358 1218 L 332 1084"
        stroke={tint}
        strokeWidth={6}
        fill="none"
        opacity={0.55}
        filter="url(#rim)"
      />
      {/* arms, hanging in the dark */}
      <path d="M 358 1200 L 392 1200 L 392 1560 L 352 1560 Z" fill="#0D1116" />
      <path d="M 688 1200 L 722 1200 L 728 1560 L 688 1560 Z" fill="#0D1116" />

    </g>
  );
};

export const Legends: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const fontsReady = useFonts();

  const push = interpolate(frame, [0, durationInFrames], [1, 1.07], CLAMP);
  const flash = SECTIONS.slice(1, 5).reduce((acc, s) => {
    const d = frame - s;
    if (d < 0 || d > 16) return acc;
    return Math.max(acc, 0.30 * Math.exp(-d / 4));
  }, 0);
  const shake = SECTIONS.slice(1, 5).reduce((acc, s) => {
    const dt = (frame - s) / 30;
    if (dt < 0 || dt > 0.5) return acc;
    return acc + 7 * Math.exp(-dt * 12) * Math.sin(dt * 48);
  }, 0);

  return (
    <AbsoluteFill style={{backgroundColor: '#05070A'}}>
      <Audio src={staticFile('audio/legends-trio.m4a')} />
      <AbsoluteFill
        style={{
          transform: `translate(${shake}px, ${shake * 0.4}px) scale(${push})`,
          transformOrigin: '50% 42%',
        }}
      >
        <Backdrop frame={frame} />

        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <filter id="rim"><feGaussianBlur stdDeviation="6" /></filter>
            <linearGradient id="shirtGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#20262F" />
              <stop offset="55%" stopColor="#141920" />
              <stop offset="100%" stopColor="#0A0D11" />
            </linearGradient>
            <linearGradient id="hemGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
              <stop offset="62%" stopColor="#FFFFFF" stopOpacity={1} />
              <stop offset="100%" stopColor="#000000" stopOpacity={1} />
            </linearGradient>
            <mask id="hemMask" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
              <rect x={0} y={700} width={1080} height={960} fill="url(#hemGrad)" />
            </mask>
          </defs>
          {JERSEYS.map((j, i) => (
            <Jersey key={i} tint={j.tint} frame={frame} appear={j.from + 10} exit={j.to} />
          ))}
        </svg>

        {/* kinetic type */}
        <AbsoluteFill>
          {BEATS.map((b, bi) => {
            if (frame < b.in - 1 || frame > b.out + 14) return null;
            const out = interpolate(frame, [b.out, b.out + 12], [1, 0], CLAMP);
            return (
              <div
                key={bi}
                style={{
                  position: 'absolute',
                  left: 80,
                  right: 80,
                  top: b.center ? 700 : 360,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 26,
                  opacity: out,
                  fontFamily: 'NotoArabic, sans-serif',
                }}
              >
                {b.lines.map((l, li) => (
                  <Reveal key={li} frame={frame} at={b.in + l.delay} dur={20}>
                    <div
                      style={{
                        fontSize: l.size,
                        fontWeight: l.weight ?? 700,
                        color: l.color ?? WHITE,
                        letterSpacing: l.track ?? 0,
                        lineHeight: 1.15,
                        textAlign: 'center',
                        textShadow: '0 8px 40px rgba(0,0,0,0.85)',
                      }}
                    >
                      {l.t}
                    </div>
                  </Reveal>
                ))}
              </div>
            );
          })}
        </AbsoluteFill>

        {/* channel signature line at the open */}
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 60,
            top: 232,
            textAlign: 'center',
            fontFamily: 'NotoArabic, sans-serif',
            fontWeight: 700,
            fontSize: 54,
            color: GOLD,
            opacity:
              interpolate(frame, [4, 24], [0, 1], CLAMP) * interpolate(frame, [116, 134], [1, 0], CLAMP),
            textShadow: '0 6px 30px rgba(0,0,0,0.9)',
          }}
        >
          متنساش تصلي علي النبي
        </div>

        {/* brand */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 96,
            textAlign: 'center',
            fontFamily: 'NotoArabic, sans-serif',
            fontWeight: 700,
            fontSize: interpolate(frame, [1140, 1210], [40, 66], CLAMP),
            color: GOLD,
            opacity:
              interpolate(frame, [20, 46], [0, 0.55], CLAMP) *
              interpolate(frame, [1152, 1190], [1, 1], CLAMP),
            letterSpacing: 3,
          }}
        >
          ما وراء الأسطورة
        </div>

        {/* top hairline */}
        <div
          style={{
            position: 'absolute',
            top: 150,
            left: 300,
            right: 300,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${GOLD_DIM}, transparent)`,
            opacity: 0.5,
          }}
        />
      </AbsoluteFill>

      {/* grade: flash, vignette, grain */}
      <AbsoluteFill style={{backgroundColor: '#FFE9C4', opacity: flash}} />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(75% 55% at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.030) 0px, rgba(255,255,255,0.030) 1px, rgba(0,0,0,0) 1px, rgba(0,0,0,0) 3px)',
          opacity: 0.35,
          mixBlendMode: 'overlay',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundColor: RED,
          opacity: 0.05,
          mixBlendMode: 'color',
        }}
      />
    </AbsoluteFill>
  );
};
