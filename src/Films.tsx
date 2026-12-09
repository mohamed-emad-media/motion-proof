import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useFonts} from './lib';

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='320' height='320' filter='url(#n)' opacity='0.55'/></svg>"
)}")`;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const OPEN_FRAMES = 36;

type Shot = {src: string; start: number; end: number; z: [number, number]; y: [number, number]};
type LineT = {t: string; from: number; to: number; size: number; hero: boolean};

const ShotLayer: React.FC<{shot: Shot; frame: number}> = ({shot, frame}) => {
  const scale = interpolate(frame, [shot.start, shot.end], shot.z, clamp);
  const ty = interpolate(frame, [shot.start, shot.end], shot.y, clamp);
  const op = Math.min(
    interpolate(frame, [shot.start, shot.start + 10], [0, 1], clamp),
    interpolate(frame, [shot.end - 10, shot.end], [1, 0], clamp)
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

const Word: React.FC<{w: string; i: number; frame: number; from: number; color: string}> = ({w, i, frame, from, color}) => {
  const t = frame - (from + i * 2.5);
  const op = interpolate(t, [0, 6], [0, 1], clamp);
  const ty = interpolate(t, [0, 9], [26, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const blur = interpolate(t, [0, 9], [10, 0], clamp);
  return (
    <span style={{display: 'inline-block', opacity: op, transform: `translateY(${ty}px)`, filter: `blur(${blur}px)`, color, margin: '0 0.1em'}}>
      {w}
    </span>
  );
};

const Line: React.FC<{line: LineT; frame: number; total: number}> = ({line, frame, total}) => {
  const inOp = interpolate(frame, [line.from, line.from + 6], [0, 1], clamp);
  const outOp = line.to >= total - 2 ? 1 : interpolate(frame, [line.to - 6, line.to], [1, 0], clamp);
  const op = Math.min(inOp, outOp);
  if (op <= 0.001) return null;
  const color = line.hero ? '#F7E9C8' : '#EAF0F7';
  const glow = line.hero
    ? `0 0 70px ${color}55, 0 0 26px ${color}33`
    : '0 8px 30px rgba(0,0,0,0.95)';
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 430, opacity: op}}>
      <div
        style={{
          direction: 'rtl',
          fontFamily: 'NotoArabic',
          fontWeight: 700,
          fontSize: line.size,
          lineHeight: 1.3,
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
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(233,183,90,0.16), rgba(4,7,12,0) 58%)'}} />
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
      <div style={{height: 2, width: ruleW, marginTop: 34, background: 'linear-gradient(90deg, rgba(233,183,90,0), rgba(233,183,90,0.9), rgba(233,183,90,0))'}} />
    </AbsoluteFill>
  );
};

const Body: React.FC<{audio: string; shots: Shot[]; lines: LineT[]; total: number}> = ({audio, shots, lines, total}) => {
  const frame = useCurrentFrame();
  const ready = useFonts();
  if (!ready) return <AbsoluteFill style={{backgroundColor: '#04070c'}} />;
  const gx = (frame * 47) % 320;
  const gy = (frame * 71) % 320;
  return (
    <AbsoluteFill style={{backgroundColor: '#04070c'}}>
      <Audio src={staticFile(audio)} />
      {shots.map((s, i) => (
        <ShotLayer key={i} shot={s} frame={frame} />
      ))}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 26%, rgba(0,0,0,0.5) 74%, rgba(0,0,0,0.92) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,7,12,0.85) 0%, rgba(4,7,12,0) 20%, rgba(4,7,12,0) 52%, rgba(4,7,12,0.94) 100%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 74% 16%, rgba(233,183,90,0.12), transparent 46%)', mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 18% 82%, rgba(58,122,140,0.16), transparent 52%)', mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{backgroundImage: GRAIN, backgroundPosition: `${gx}px ${gy}px`, opacity: 0.13, mixBlendMode: 'overlay'}} />
      {lines.map((l, i) => (
        <Line key={i} line={l} frame={frame} total={total} />
      ))}
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 96}}>
        <div style={{direction: 'rtl', fontFamily: 'NotoArabic', fontWeight: 700, fontSize: 27, letterSpacing: 6, color: 'rgba(233,183,90,0.55)'}}>
          ما وراء الأسطورة
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Film: React.FC<{audio: string; shots: Shot[]; lines: LineT[]; body: number}> = ({audio, shots, lines, body}) => (
  <AbsoluteFill style={{backgroundColor: '#04070c'}}>
    <Opener />
    <Sequence from={OPEN_FRAMES} layout="none">
      <Body audio={audio} shots={shots} lines={lines} total={body} />
    </Sequence>
  </AbsoluteFill>
);

const SHOTS_KAKA: Shot[] = [
  {src: 'img/z-figure.png', start: 0, end: 142, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-gold.png', start: 142, end: 209, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-tunnel.png', start: 209, end: 296, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-shoulders.png', start: 296, end: 361, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-injury.png', start: 361, end: 505, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-stadium.png', start: 505, end: 606, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-cup.png', start: 606, end: 687, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-walkaway.png', start: 687, end: 1174, z: [1.04, 1.16], y: [8, -14]},
];

const LINES_KAKA: LineT[] = [
  {t: 'كاكا', from: 0, to: 24, size: 96, hero: true},
  {t: 'دخل ريال مدريد وهو أحسن لاعب في العالم', from: 24, to: 142, size: 62, hero: false},
  {t: '٢٠٠٧ · الكرة الذهبية', from: 142, to: 209, size: 78, hero: false},
  {t: '٢٠٠٩ · من ميلان للريال', from: 209, to: 258, size: 62, hero: false},
  {t: '٦٧ مليون يورو', from: 258, to: 296, size: 96, hero: true},
  {t: 'تاني أغلى صفقة بعد زيدان', from: 296, to: 361, size: 62, hero: false},
  {t: 'الحكاية مكانتش سهلة', from: 361, to: 423, size: 78, hero: false},
  {t: 'جراحة غيّبته ٨ شهور', from: 423, to: 505, size: 78, hero: false},
  {t: '١٢٠ ماتش · ٢٩ هدف · ٣٢ أسيست', from: 505, to: 606, size: 62, hero: false},
  {t: 'كأس الملك ٢٠١١ · الليجا ٢٠١٢', from: 606, to: 687, size: 62, hero: false},
  {t: 'ومشي سنة ٢٠١٣', from: 687, to: 733, size: 78, hero: false},
  {t: 'كاكا مكانش فاشل', from: 733, to: 857, size: 96, hero: true},
  {t: 'كان راجل ركبته خلصت بدري', from: 857, to: 980, size: 62, hero: false},
  {t: 'ما تنساش تتابعني · قولي القصة الجاية عن مين', from: 980, to: 1147, size: 62, hero: false},
];

export const KakaFilm: React.FC = () => (
  <Film audio="audio/kaka-film.m4a" shots={SHOTS_KAKA} lines={LINES_KAKA} body={1174} />
);

export const KAKA_FRAMES = 1210;

const SHOTS_ISCO: Shot[] = [
  {src: 'img/z-figure.png', start: 0, end: 155, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-net.png', start: 155, end: 242, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-stadium.png', start: 242, end: 342, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-cup.png', start: 342, end: 380, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-medals.png', start: 380, end: 512, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-shoulders.png', start: 512, end: 610, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-tunnel.png', start: 610, end: 657, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-walkaway.png', start: 657, end: 931, z: [1.04, 1.16], y: [8, -14]},
];

const LINES_ISCO: LineT[] = [
  {t: 'إيسكو · ٢٠١٣', from: 0, to: 93, size: 96, hero: true},
  {t: 'من مالاجا وعمره ٢١ سنة', from: 93, to: 155, size: 62, hero: false},
  {t: 'أول ماتش: هدف وفوز على بيتيس', from: 155, to: 242, size: 62, hero: false},
  {t: '٩ سنين في الريال', from: 242, to: 295, size: 96, hero: true},
  {t: '٣٥٣ ماتش · ٥٣ هدف', from: 295, to: 342, size: 78, hero: false},
  {t: 'و١٩ بطولة', from: 342, to: 380, size: 96, hero: true},
  {t: '٥ دوري أبطال · ٤ كأس عالم', from: 380, to: 464, size: 62, hero: false},
  {t: 'و٣ لاليجا', from: 464, to: 512, size: 78, hero: false},
  {t: '٢٠١٧ · أحسن لاعب في السوبر', from: 512, to: 610, size: 62, hero: false},
  {t: '٢٠٢٢ · مشي', from: 610, to: 657, size: 78, hero: false},
  {t: 'مكانش النجم الأول · بس كل مدرب كان محتاجه', from: 657, to: 760, size: 62, hero: false},
  {t: 'ما تنساش تتابعني · قولي القصة الجاية عن مين', from: 760, to: 904, size: 62, hero: false},
];

export const IscoFilm: React.FC = () => (
  <Film audio="audio/isco-film.m4a" shots={SHOTS_ISCO} lines={LINES_ISCO} body={931} />
);

export const ISCO_FRAMES = 967;

const SHOTS_KROOS: Shot[] = [
  {src: 'img/z-figure.png', start: 0, end: 99, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-stadium.png', start: 99, end: 202, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-cup.png', start: 202, end: 240, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-trophyraise.png', start: 240, end: 346, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-tunnel.png', start: 346, end: 435, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-trophyraise.png', start: 435, end: 472, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-shoulders.png', start: 472, end: 590, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-boots.png', start: 590, end: 688, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-walkaway.png', start: 688, end: 859, z: [1.04, 1.16], y: [8, -14]},
];

const LINES_KROOS: LineT[] = [
  {t: 'كروس · من بايرن ميونخ ٢٠١٤', from: 0, to: 99, size: 96, hero: true},
  {t: '١٠ سنين', from: 99, to: 144, size: 96, hero: true},
  {t: '٤٦٥ ماتش', from: 144, to: 202, size: 78, hero: false},
  {t: '٢٨ هدف · ٢٣ بطولة', from: 202, to: 240, size: 78, hero: false},
  {t: '٥ دوري أبطال مع الريال', from: 240, to: 296, size: 62, hero: false},
  {t: 'بدأ الخمس نهائيات كلها أساسي', from: 296, to: 346, size: 62, hero: false},
  {t: '٢٠٢٤ · آخر ماتش في حياته', from: 346, to: 435, size: 62, hero: false},
  {t: 'دوري الأبطال السادس', from: 435, to: 472, size: 96, hero: true},
  {t: 'رقم قياسي مشترك', from: 472, to: 516, size: 78, hero: false},
  {t: 'مع خينتو وكارفخال ومودريتش وناتشو', from: 516, to: 590, size: 62, hero: false},
  {t: 'وبعدها علّق الشوز', from: 590, to: 688, size: 78, hero: false},
  {t: 'ما تنساش تتابعني · قولي القصة الجاية عن مين', from: 688, to: 832, size: 62, hero: false},
];

export const KroosFilm: React.FC = () => (
  <Film audio="audio/kroos-film.m4a" shots={SHOTS_KROOS} lines={LINES_KROOS} body={859} />
);

export const KROOS_FRAMES = 895;
