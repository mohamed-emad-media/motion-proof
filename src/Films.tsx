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
  {src: 'img/z-figure.png', start: 0, end: 136, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-gold.png', start: 136, end: 283, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-tunnel.png', start: 283, end: 506, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-injury.png', start: 506, end: 699, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-stadium.png', start: 699, end: 882, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-cup.png', start: 882, end: 1048, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-walkaway.png', start: 1048, end: 1425, z: [1.04, 1.16], y: [8, -14]},
];

const LINES_KAKA: LineT[] = [
  {t: 'كاكا', from: 0, to: 31, size: 96, hero: true},
  {t: 'الراجل اللي دخل ريال مدريد وهو أحسن لاعب في العالم', from: 31, to: 136, size: 56, hero: false},
  {t: 'في ميلان كان أسطورة', from: 136, to: 202, size: 72, hero: false},
  {t: 'دوري أبطال ٢٠٠٧ · كورة ذهبية ٢٠٠٧', from: 202, to: 283, size: 56, hero: false},
  {t: '٢٠٠٩ · الريال دفع ٦٧ مليون يورو', from: 283, to: 411, size: 74, hero: true},
  {t: 'تاني أغلى صفقة في التاريخ', from: 411, to: 479, size: 72, hero: false},
  {t: 'بعد زيدان', from: 479, to: 506, size: 96, hero: true},
  {t: 'أول موسم كان كويس', from: 506, to: 553, size: 88, hero: false},
  {t: 'بس بعدها الركبة', from: 553, to: 589, size: 88, hero: false},
  {t: 'جراحة ٢٠١٠ · غيّبته ٨ شهور', from: 589, to: 699, size: 72, hero: false},
  {t: '٤ سنين · ١٢٠ ماتش', from: 699, to: 790, size: 74, hero: true},
  {t: '٢٩ هدف · ٣٢ أسيست', from: 790, to: 882, size: 88, hero: false},
  {t: 'كأس الملك ٢٠١١', from: 882, to: 932, size: 88, hero: false},
  {t: 'والليجا ٢٠١٢ بـ١٠٠ نقطة', from: 932, to: 1048, size: 72, hero: false},
  {t: 'مشي ٢٠١٣ · رجع ميلان', from: 1048, to: 1115, size: 72, hero: false},
  {t: 'وبعدها أورلاندو', from: 1115, to: 1165, size: 88, hero: false},
  {t: 'كاكا مكانش فاشل', from: 1165, to: 1215, size: 96, hero: true},
  {t: 'كان راجل ركبته خلصت بدري', from: 1215, to: 1292, size: 72, hero: false},
  {t: 'ما تنساش تتابعني · قولي القصة الجاية عن مين', from: 1292, to: 1425, size: 56, hero: false},
];

export const KakaFilm: React.FC = () => (
  <Film audio="audio/kaka-story.m4a" shots={SHOTS_KAKA} lines={LINES_KAKA} body={1425} />
);

export const KAKA_FRAMES = 1461;

const SHOTS_ISCO: Shot[] = [
  {src: 'img/z-figure.png', start: 0, end: 174, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-net.png', start: 174, end: 274, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-crowd.png', start: 274, end: 429, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-medals.png', start: 429, end: 625, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-shoulders.png', start: 625, end: 767, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-tunnel.png', start: 767, end: 915, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-walkaway.png', start: 915, end: 1197, z: [1.04, 1.16], y: [8, -14]},
];

const LINES_ISCO: LineT[] = [
  {t: 'إيسكو', from: 0, to: 48, size: 96, hero: true},
  {t: 'وصل الريال سنة ٢٠١٣ · من مالاجا وعمره ٢١ سنة', from: 48, to: 174, size: 56, hero: false},
  {t: 'أول ماتش: هدف وفوز على بيتيس', from: 174, to: 274, size: 72, hero: false},
  {t: '٢٠١٤ · نجم نهائي كأس الملك ضد برشلونة', from: 274, to: 429, size: 56, hero: false},
  {t: '٩ سنين · ٣٥٣ ماتش · ٥٣ هدف', from: 429, to: 526, size: 74, hero: true},
  {t: 'و١٩ بطولة · منهم ٥ دوري أبطال', from: 526, to: 625, size: 72, hero: false},
  {t: '٢٠١٧ · أحسن لاعب في السوبر الأوروبي', from: 625, to: 767, size: 56, hero: false},
  {t: '٢٠٢٢ · مشي', from: 767, to: 819, size: 96, hero: true},
  {t: 'إشبيلية · وبعدها بيتيس', from: 819, to: 915, size: 72, hero: false},
  {t: 'مكانش النجم الأول', from: 915, to: 945, size: 88, hero: false},
  {t: 'بس كل مدرب كان محتاجه', from: 945, to: 1049, size: 72, hero: false},
  {t: 'ما تنساش تتابعني · قولي القصة الجاية عن مين', from: 1049, to: 1197, size: 56, hero: false},
];

export const IscoFilm: React.FC = () => (
  <Film audio="audio/isco-story.m4a" shots={SHOTS_ISCO} lines={LINES_ISCO} body={1197} />
);

export const ISCO_FRAMES = 1233;

const SHOTS_KROOS: Shot[] = [
  {src: 'img/z-figure.png', start: 0, end: 175, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-stadium.png', start: 175, end: 270, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-cup.png', start: 270, end: 354, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-trophyraise.png', start: 354, end: 639, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-crowd.png', start: 639, end: 789, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-boots.png', start: 789, end: 933, z: [1.04, 1.16], y: [8, -14]},
  {src: 'img/z-walkaway.png', start: 933, end: 1041, z: [1.04, 1.16], y: [8, -14]},
];

const LINES_KROOS: LineT[] = [
  {t: 'كروس', from: 0, to: 45, size: 96, hero: true},
  {t: '٢٠١٤ · من بايرن ميونخ بعد كأس العالم', from: 45, to: 175, size: 56, hero: false},
  {t: 'أول ماتش: السوبر الأوروبي ضد إشبيلية', from: 175, to: 270, size: 56, hero: false},
  {t: '١٠ سنين · ٤٦٥ ماتش', from: 270, to: 354, size: 74, hero: true},
  {t: '٢٨ هدف · ٢٣ بطولة', from: 354, to: 435, size: 88, hero: false},
  {t: '٥ دوري أبطال · بدأ الخمس نهائيات', from: 435, to: 498, size: 56, hero: false},
  {t: '٢٠٢٤ · آخر ماتش في حياته', from: 498, to: 639, size: 74, hero: true},
  {t: 'رفع السادس · رقم قياسي مشترك مع خينتو وكارفخال ومودريتش وناتشو', from: 639, to: 789, size: 56, hero: false},
  {t: 'وبعدها علّق الشوز', from: 789, to: 825, size: 88, hero: false},
  {t: 'كروس مكانش بيلعب كورة · كان بيمشي الملعب', from: 825, to: 933, size: 74, hero: true},
  {t: 'ما تنساش تتابعني · قولي القصة الجاية عن مين', from: 933, to: 1041, size: 56, hero: false},
];

export const KroosFilm: React.FC = () => (
  <Film audio="audio/kroos-story.m4a" shots={SHOTS_KROOS} lines={LINES_KROOS} body={1041} />
);

export const KROOS_FRAMES = 1077;
