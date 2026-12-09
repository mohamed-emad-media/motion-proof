import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {useFonts} from './lib';

/* ------------------------------------------------------------------ *
 * «فضول بالمصري» — POV: الترابيزة
 * A 14s vertical 2D cartoon built entirely from code: the mascot cat
 * knocks four things off the bench one by one and then claims nothing
 * happened. Same beats, bubbles, brand and audio as the channel reel.
 * ------------------------------------------------------------------ */

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const C = {
  wall: '#9BA1B6',
  wallLine: '#AAB0C2',
  floor: '#7E5333',
  wood: '#A9722F',
  woodLight: '#C08A45',
  woodDark: '#6E4429',
  ink: '#2A2018',
  fur: '#F0A24A',
  furShade: '#E08E32',
  cream: '#FBE6C8',
  ear: '#F0A9A0',
  nose: '#C05A5A',
  green: '#1E3B33',
  gold: '#E8B23C',
  leaf: '#4FA84A',
  leafDark: '#3C8A39',
  pot: '#C4643C',
  potDark: '#A54F2C',
  mug: '#D5453C',
  bookRed: '#D5453C',
  bookWhite: '#F2EDE3',
  bubble: '#FFFFFF',
};

const FLOOR_Y = 1310;
const BENCH_TOP = 1130;
const BENCH_BOTTOM = 1220;
const CAT_X = 668;
const CAT_FEET = 1380;

type Expr = 'neutral' | 'smug' | 'wide';

/* ---------------------------- cat ---------------------------- */

const Cat: React.FC<{
  pawX: number; // local x of the pushing paw
  pawY: number;
  expr: Expr;
  blink: number; // 0 open .. 1 closed
  tail: number; // -1 .. 1 sway
  bob: number;
  lean: number;
}> = ({pawX, pawY, expr, blink, tail, bob, lean}) => {
  const browTilt = expr === 'smug' ? 16 : expr === 'wide' ? -18 : 0;
  const eyeSquash = expr === 'wide' ? 1.08 : 1;
  const eyeOpen = 1 - blink * 0.92;
  const pupilR = expr === 'wide' ? 15 : 19;
  const mouth =
    expr === 'wide'
      ? 'M -30 -500 Q 0 -468 30 -500'
      : expr === 'smug'
        ? 'M -34 -505 Q 0 -498 34 -505'
        : 'M -32 -506 Q 0 -478 32 -506';

  return (
    <g transform={`translate(${CAT_X} ${CAT_FEET + bob}) rotate(${lean} 0 -120)`}>
      {/* tail */}
      <g transform={`rotate(${tail * 9} 96 -390)`}>
        <path
          d="M 92 -392 C 176 -404 232 -468 230 -556 C 228 -614 196 -642 172 -614"
          fill="none"
          stroke={C.ink}
          strokeWidth={46}
          strokeLinecap="round"
        />
        <path
          d="M 92 -392 C 176 -404 232 -468 230 -556 C 228 -614 196 -642 172 -614"
          fill="none"
          stroke={C.fur}
          strokeWidth={30}
          strokeLinecap="round"
        />
      </g>

      {/* legs */}
      <rect x={-64} y={-210} width={48} height={210} rx={24} fill={C.fur} stroke={C.ink} strokeWidth={9} />
      <rect x={16} y={-210} width={48} height={210} rx={24} fill={C.fur} stroke={C.ink} strokeWidth={9} />
      <ellipse cx={-40} cy={-10} rx={38} ry={22} fill={C.cream} stroke={C.ink} strokeWidth={9} />
      <ellipse cx={40} cy={-10} rx={38} ry={22} fill={C.cream} stroke={C.ink} strokeWidth={9} />

      {/* body */}
      <path
        d="M -112 -300 C -128 -420 -104 -470 0 -470 C 104 -470 128 -420 112 -300 C 104 -190 62 -140 0 -140 C -62 -140 -104 -190 -112 -300 Z"
        fill={C.fur}
        stroke={C.ink}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      <ellipse cx={0} cy={-278} rx={84} ry={150} fill={C.cream} />

      {/* right arm (parked) */}
      <path d="M 104 -424 Q 138 -360 132 -268" stroke={C.ink} strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d="M 104 -424 Q 138 -360 132 -268" stroke={C.fur} strokeWidth={20} fill="none" strokeLinecap="round" />
      <circle cx={132} cy={-258} r={28} fill={C.cream} stroke={C.ink} strokeWidth={9} />

      {/* left arm (pushes) */}
      <path
        d={`M -104 -424 Q ${(-104 + pawX) / 2 - 26} ${(-424 + pawY) / 2 - 10} ${pawX} ${pawY}`}
        stroke={C.ink}
        strokeWidth={40}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M -104 -424 Q ${(-104 + pawX) / 2 - 26} ${(-424 + pawY) / 2 - 10} ${pawX} ${pawY}`}
        stroke={C.fur}
        strokeWidth={24}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx={pawX} cy={pawY} r={28} fill={C.cream} stroke={C.ink} strokeWidth={9} />

      {/* ears */}
      <path d="M -152 -676 L -196 -812 L -46 -770 Z" fill={C.fur} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -140 -696 L -170 -780 L -76 -752 Z" fill={C.ear} />
      <path d="M 152 -676 L 196 -812 L 46 -770 Z" fill={C.fur} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M 140 -696 L 170 -780 L 76 -752 Z" fill={C.ear} />

      {/* head */}
      <circle cx={0} cy={-600} r={178} fill={C.fur} stroke={C.ink} strokeWidth={9} />

      {/* forehead stripes */}
      <path d="M -46 -742 L -44 -704 M 0 -752 L 0 -708 M 46 -742 L 44 -704" stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={0.85} />

      {/* muzzle */}
      <ellipse cx={0} cy={-520} rx={112} ry={74} fill={C.cream} />
      {/* eyes */}
      <g transform={`translate(0 -620) scale(1 ${eyeOpen})`}>
        <ellipse cx={-72} cy={0} rx={48} ry={54 * eyeSquash} fill="#FFFFFF" stroke={C.ink} strokeWidth={8} />
        <ellipse cx={72} cy={0} rx={48} ry={54 * eyeSquash} fill="#FFFFFF" stroke={C.ink} strokeWidth={8} />
        <circle cx={-70} cy={4} r={pupilR} fill={C.ink} />
        <circle cx={74} cy={4} r={pupilR} fill={C.ink} />
        <circle cx={-58} cy={-10} r={7} fill="#FFFFFF" />
        <circle cx={86} cy={-10} r={7} fill="#FFFFFF" />
      </g>
      {/* eyebrows */}
      <path
        d={`M -118 ${-704 + (expr === 'smug' ? 6 : 0)} L -40 ${-704 - browTilt}`}
        stroke={C.ink}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <path
        d={`M 118 ${-704 + (expr === 'smug' ? 6 : 0)} L 40 ${-704 - browTilt}`}
        stroke={C.ink}
        strokeWidth={8}
        strokeLinecap="round"
      />
      {/* nose + mouth */}
      <path d="M -19 -560 Q 0 -544 19 -560 Q 0 -534 -19 -560 Z" fill={C.nose} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={mouth} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* whiskers */}
      <path d="M -128 -540 L -206 -556 M -128 -516 L -208 -516 M -128 -492 L -204 -476" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <path d="M 128 -540 L 206 -556 M 128 -516 L 208 -516 M 128 -492 L 204 -476" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/* --------------------------- props --------------------------- */

type Prop = {
  id: string;
  x: number; // centre x on the bench
  w: number;
  h: number;
  knock: number; // frame the cat hits it
  landY: number; // resting centre y on the floor
  vx: number;
  spin: number;
};

const PROPS: Prop[] = [
  {id: 'bookWhite', x: 330, w: 72, h: 190, knock: 66, landY: 1352, vx: -110, spin: -420},
  {id: 'bookRed', x: 404, w: 74, h: 214, knock: 117, landY: 1338, vx: -150, spin: 380},
  {id: 'mug', x: 470, w: 80, h: 100, knock: 177, landY: 1348, vx: -120, spin: -520},
  {id: 'plant', x: 226, w: 160, h: 250, knock: 243, landY: 1332, vx: -10, spin: -72},
];

const GRAVITY = 2900;

const fall = (frame: number, p: Prop) => {
  const t = (frame - p.knock) / 30;
  const y0 = BENCH_TOP - p.h / 2;
  const vy0 = -120;
  if (t <= 0) return {x: p.x, y: y0, rot: 0, landed: false, dust: -1};
  const tLand = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * GRAVITY * (p.landY - y0))) / GRAVITY;
  if (t < tLand) {
    return {
      x: p.x + p.vx * t,
      y: y0 + vy0 * t + 0.5 * GRAVITY * t * t,
      rot: p.spin * t,
      landed: false,
      dust: -1,
    };
  }
  const dt = t - tLand;
  const bounceH = 46 * Math.exp(-dt * 6);
  const u = Math.min(dt / 0.26, 1);
  const lift = 4 * bounceH * u * (1 - u);
  return {
    x: p.x + p.vx * tLand + p.vx * 0.18 * (1 - Math.exp(-dt * 8)),
    y: p.landY - lift,
    rot: p.spin * tLand + p.spin * 0.06 * (1 - Math.exp(-dt * 9)),
    landed: true,
    dust: dt,
  };
};

const Plant: React.FC = () => (
  <g>
    {/* leaves */}
    <path d="M 0 -110 C -6 -180 -60 -196 -84 -230" stroke={C.leafDark} strokeWidth={26} strokeLinecap="round" fill="none" />
    <path d="M 4 -110 C 4 -190 -18 -232 -34 -262" stroke={C.leaf} strokeWidth={26} strokeLinecap="round" fill="none" />
    <path d="M 10 -110 C 26 -186 62 -208 84 -244" stroke={C.leaf} strokeWidth={26} strokeLinecap="round" fill="none" />
    <path d="M -4 -110 C -30 -160 -78 -166 -104 -190" stroke={C.leaf} strokeWidth={24} strokeLinecap="round" fill="none" />
    <path d="M 8 -110 C 34 -150 74 -150 100 -172" stroke={C.leafDark} strokeWidth={24} strokeLinecap="round" fill="none" />
    {/* pot */}
    <path d="M -78 -110 L 78 -110 L 58 0 L -58 0 Z" fill={C.pot} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-84} y={-124} width={168} height={22} rx={8} fill={C.potDark} stroke={C.ink} strokeWidth={9} />
  </g>
);

const PropArt: React.FC<{id: string}> = ({id}) => {
  if (id === 'plant') return <Plant />;
  if (id === 'mug')
    return (
      <g>
        <rect x={-44} y={-52} width={88} height={104} rx={12} fill={C.mug} stroke={C.ink} strokeWidth={9} />
        <path d="M 44 -26 C 82 -26 82 26 44 26" stroke={C.ink} strokeWidth={9} fill="none" />
        <rect x={-44} y={-52} width={88} height={16} rx={8} fill="#B93B33" stroke={C.ink} strokeWidth={7} />
      </g>
    );
  if (id === 'bookWhite')
    return (
      <g>
        <rect x={-34} y={-92} width={68} height={184} rx={6} fill={C.bookWhite} stroke={C.ink} strokeWidth={9} />
        <rect x={-34} y={-92} width={20} height={184} rx={6} fill="#D8E4EC" stroke={C.ink} strokeWidth={7} />
      </g>
    );
  return (
    <g>
      <rect x={-36} y={-106} width={72} height={212} rx={6} fill={C.bookRed} stroke={C.ink} strokeWidth={9} />
      <rect x={-36} y={-106} width={22} height={212} rx={6} fill="#B93B33" stroke={C.ink} strokeWidth={7} />
    </g>
  );
};

/* --------------------------- bubble --------------------------- */

const Bubble: React.FC<{frame: number; inAt: number; outAt: number; text: string; left: number; top: number; tail: 'left' | 'right'}> = ({
  frame,
  inAt,
  outAt,
  text,
  left,
  top,
  tail,
}) => {
  const {fps} = useVideoConfig();
  if (frame < inAt - 1 || frame > outAt + 12) return null;
  const s = spring({frame: frame - inAt, fps, config: {damping: 12, stiffness: 220, mass: 0.5}});
  const out = interpolate(frame, [outAt, outAt + 10], [1, 0], CLAMP);
  const scale = interpolate(s, [0, 1], [0.62, 1], CLAMP) * (0.94 + 0.06 * out);
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        transform: `scale(${scale})`,
        transformOrigin: tail === 'left' ? '20% 100%' : '80% 100%',
        opacity: out,
      }}
    >
      <div
        style={{
          background: C.bubble,
          border: `9px solid ${C.ink}`,
          borderRadius: 62,
          padding: '22px 52px 26px',
          fontFamily: 'NotoArabic, sans-serif',
          fontWeight: 700,
          fontSize: 66,
          color: C.ink,
          whiteSpace: 'nowrap',
          boxShadow: '0 10px 0 rgba(42,32,24,0.12)',
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: -44,
          left: tail === 'left' ? 70 : undefined,
          right: tail === 'right' ? 70 : undefined,
          width: 0,
          height: 0,
          borderLeft: '34px solid transparent',
          borderRight: '34px solid transparent',
          borderTop: `46px solid ${C.ink}`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -30,
          left: tail === 'left' ? 79 : undefined,
          right: tail === 'right' ? 79 : undefined,
          width: 0,
          height: 0,
          borderLeft: '25px solid transparent',
          borderRight: '25px solid transparent',
          borderTop: `36px solid ${C.bubble}`,
        }}
      />
    </div>
  );
};

/* --------------------------- scene --------------------------- */

export const CatTable: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const fontsReady = useFonts();

  // intro pop for the whole scene
  const intro = spring({frame, fps, config: {damping: 14, stiffness: 140, mass: 0.7}});

  // cat idle life
  const bob = Math.sin(frame / 13) * 5;
  const tail = Math.sin(frame / 21);
  const blinkPhase = [24, 168, 296, 372];
  const blink = Math.max(
    0,
    ...blinkPhase.map((b) => interpolate(frame, [b, b + 3, b + 7], [0, 1, 0], CLAMP))
  );

  // expression timeline: wide-eyed at every impact, deadpan the rest of the time
  const impact = PROPS.some((p) => frame >= p.knock - 2 && frame <= p.knock + 9);
  const expr: Expr = impact ? 'wide' : frame >= 70 ? 'smug' : 'neutral';

  // paw push: one reach per knock
  const reach = Math.max(
    0,
    ...PROPS.map((p) => {
      const up = interpolate(frame, [p.knock - 12, p.knock - 1], [0, 1], CLAMP);
      const down = interpolate(frame, [p.knock + 3, p.knock + 18], [1, 0], CLAMP);
      return Math.min(up, down);
    })
  );
  const target = PROPS.reduce(
    (acc, p) => {
      const up = interpolate(frame, [p.knock - 12, p.knock - 1], [0, 1], CLAMP);
      const down = interpolate(frame, [p.knock + 3, p.knock + 18], [1, 0], CLAMP);
      const a = Math.min(up, down);
      return a > acc.a ? {a, x: p.x - CAT_X + 24} : acc;
    },
    {a: 0, x: 0}
  );
  const restX = -132;
  const restY = -252;
  const pawX = restX + (target.x - restX) * target.a;
  const pawY = restY + (-330 - restY) * target.a;

  // camera: slow push in + damped knock shake
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05], CLAMP);
  const shake = PROPS.reduce((acc, p) => {
    const dt = (frame - p.knock) / 30;
    if (dt < 0 || dt > 0.55) return acc;
    return acc + 9 * Math.exp(-dt * 11) * Math.sin(dt * 52);
  }, 0);
  const swayX = Math.sin(frame / 47) * 4 + shake;
  const swayY = Math.cos(frame / 61) * 5 + shake * 0.6;

  return (
    <AbsoluteFill style={{backgroundColor: C.wall}}>
      <Audio src={staticFile('audio/fodoul-cat-table.m4a')} />
      <AbsoluteFill
        style={{
          transform: `translate(${swayX}px, ${swayY}px) scale(${push * interpolate(intro, [0, 1], [0.97, 1], CLAMP)})`,
          transformOrigin: '50% 55%',
          opacity: fontsReady ? 1 : 1,
        }}
      >
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          {/* wall */}
          <rect x={0} y={0} width={1080} height={FLOOR_Y} fill={C.wall} />
          <path d="M 0 530 H 1080 M 0 800 H 1080" stroke={C.wallLine} strokeWidth={4} />
          {/* floor */}
          <rect x={0} y={FLOOR_Y} width={1080} height={1920 - FLOOR_Y} fill={C.floor} />

          {/* bench */}
          <rect x={0} y={BENCH_TOP} width={1080} height={BENCH_BOTTOM - BENCH_TOP} fill={C.wood} stroke={C.ink} strokeWidth={9} />
          <rect x={0} y={BENCH_TOP} width={1080} height={16} fill={C.woodLight} />
          <rect x={120} y={BENCH_BOTTOM} width={70} height={110} fill={C.woodDark} stroke={C.ink} strokeWidth={9} />
          <rect x={930} y={BENCH_BOTTOM} width={70} height={110} fill={C.woodDark} stroke={C.ink} strokeWidth={9} />

          {/* props still on the bench (behind the cat) */}
          {PROPS.map((p) => {
            const st = fall(frame, p);
            if (st.landed || frame >= p.knock) return null;
            return (
              <g key={p.id} transform={`translate(${p.x} ${BENCH_TOP})`}>
                <PropArt id={p.id} />
              </g>
            );
          })}

          <ellipse cx={CAT_X + 6} cy={CAT_FEET + 16} rx={150} ry={26} fill="rgba(60,34,18,0.16)" />
          <Cat pawX={pawX} pawY={pawY} expr={expr} blink={blink} tail={tail} bob={bob} lean={shake * 0.35} />

          {/* props in flight / on the floor */}
          {PROPS.map((p) => {
            const st = fall(frame, p);
            if (frame < p.knock) return null;
            return (
              <g key={p.id} transform={`translate(${st.x} ${st.y}) rotate(${st.rot})`}>
                <PropArt id={p.id} />
              </g>
            );
          })}

          {/* dust puffs on landing */}
          {PROPS.map((p) => {
            const st = fall(frame, p);
            if (st.dust < 0 || st.dust > 0.5) return null;
            const k = st.dust / 0.5;
            return (
              <g key={`d-${p.id}`} opacity={0.5 * (1 - k)}>
                <circle cx={st.x - 60 - 40 * k} cy={st.y + 60} r={16 + 34 * k} fill={C.cream} />
                <circle cx={st.x + 50 + 46 * k} cy={st.y + 66} r={12 + 26 * k} fill={C.cream} />
              </g>
            );
          })}
        </svg>

        {/* speech bubbles */}
        <Bubble frame={frame} inAt={57} outAt={88} text="دي مش ثابتة" left={300} top={396} tail="left" />
        <Bubble frame={frame} inAt={145} outAt={172} text="ودي كمان" left={360} top={430} tail="left" />
        <Bubble frame={frame} inAt={222} outAt={255} text="أنا بظبطها بس" left={280} top={396} tail="left" />
        <Bubble frame={frame} inAt={317} outAt={419} text="مفيش حاجة وقعت" left={300} top={396} tail="left" />
      </AbsoluteFill>

      {/* title strip */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 110,
          width: 1000,
          height: 160,
          borderRadius: 36,
          background: C.green,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 26,
          opacity: interpolate(intro, [0, 0.6], [0, 1], CLAMP),
          transform: `translateY(${interpolate(intro, [0, 1], [-40, 0], CLAMP)}px)`,
        }}
      >
        <span style={{fontFamily: 'NotoArabic, sans-serif', fontWeight: 700, fontSize: 82, color: C.gold, WebkitTextStroke: `3px ${C.gold}`, letterSpacing: 2}}>POV:</span>
        <span style={{fontFamily: 'NotoArabic, sans-serif', fontWeight: 700, fontSize: 86, color: C.gold, WebkitTextStroke: `3px ${C.gold}`}}>الترابيزة</span>
      </div>

      {/* brand mark */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 70,
          textAlign: 'center',
          fontFamily: 'NotoArabic, sans-serif',
          fontWeight: 700,
          fontSize: 42,
          WebkitTextStroke: `1.5px ${C.green}`,
          color: C.green,
          opacity: interpolate(frame, [8, 24], [0, 1], CLAMP),
        }}
      >
        فضول بالمصري
      </div>
    </AbsoluteFill>
  );
};
