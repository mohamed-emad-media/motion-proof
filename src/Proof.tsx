import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const W = 1080;
const H = 1920;

const useFonts = () => {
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

const Background: React.FC<{frame: number}> = ({frame}) => {
  const a = Math.sin(frame / 45) * 140;
  const b = Math.cos(frame / 60) * 160;
  const hue = interpolate(frame, [0, 300], [0, 60]);
  return (
    <AbsoluteFill style={{backgroundColor: '#05060f'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${50 + a / 12}% ${28 + b / 30}%, hsla(${255 + hue}, 85%, 60%, 0.42), transparent 55%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${46 - a / 14}% ${74 - b / 40}%, hsla(${180 + hue}, 90%, 55%, 0.35), transparent 58%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.7) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const Particles: React.FC<{frame: number; count: number}> = ({frame, count}) => {
  return (
    <AbsoluteFill>
      {new Array(count).fill(0).map((_, i) => {
        const x = rand(i) * W;
        const speed = 0.5 + rand(i + 7) * 2.2;
        const drift = Math.sin((frame + i * 20) / 40) * 18;
        const y = H + 120 - ((frame * speed + rand(i + 3) * (H + 240)) % (H + 240));
        const size = 3 + rand(i + 11) * 7;
        const twinkle = 0.25 + 0.75 * Math.abs(Math.sin((frame + i * 13) / 22));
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
              backgroundColor: i % 5 === 0 ? '#ffd166' : '#7fe7ff',
              opacity: twinkle * 0.85,
              boxShadow: `0 0 ${size * 3}px ${i % 5 === 0 ? '#ffd166' : '#7fe7ff'}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const word = (text: string, delay: number, frame: number, fps: number) => {
  const s = spring({frame: frame - delay, fps, config: {damping: 13, mass: 0.7, stiffness: 130}});
  return {
    display: 'inline-block',
    transform: `translateY(${(1 - s) * 90}px) scale(${0.55 + 0.45 * s}) rotate(${(1 - s) * -10}deg)`,
    opacity: Math.min(1, s * 1.4),
    filter: `blur(${(1 - s) * 12}px)`,
  } as React.CSSProperties;
};

const BeatStatic: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const fadeOut = interpolate(frame, [58, 76], [1, 0], {extrapolateRight: 'clamp'});
  const slash = spring({frame: frame - 44, fps, config: {damping: 16, stiffness: 90}});
  const slashW = interpolate(slash, [0, 1], [0, 1080]);
  return (
    <AbsoluteFill style={{opacity: fadeOut, justifyContent: 'center', alignItems: 'center'}}>
      <div style={{direction: 'rtl', textAlign: 'center', fontFamily: 'NotoArabic', padding: '0 70px'}}>
        <div style={{position: 'relative', display: 'inline-block'}}>
          <div style={{fontSize: 132, color: '#f4f7ff', lineHeight: 1.25, fontWeight: 700}}>
            <span style={word('شرائح', 2, frame, fps)}>شرائح</span>{' '}
            <span style={word('ثابتة', 10, frame, fps)}>ثابتة</span>
          </div>
          <div
            style={{
              position: 'absolute',
              top: '52%',
              right: 0,
              height: 10,
              width: slashW,
              borderRadius: 6,
              background: 'linear-gradient(90deg,#ff3d68,#ff9f43)',
              transform: 'rotate(-4deg)',
              boxShadow: '0 0 28px rgba(255,61,104,0.85)',
            }}
          />
        </div>
        <div
          style={{
            marginTop: 44,
            fontSize: 44,
            color: '#9fb0d0',
            opacity: interpolate(frame, [18, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
            letterSpacing: 1,
          }}
        >
          الشكل القديم
        </div>
      </div>
    </AbsoluteFill>
  );
};

const BeatMotion: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const f = frame - 78;
  const inA = spring({frame: f, fps, config: {damping: 14, stiffness: 110}});
  const inB = spring({frame: f - 10, fps, config: {damping: 14, stiffness: 110}});
  const sweep = interpolate(f, [10, 55], [160, -60], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const underline = spring({frame: f - 26, fps, config: {damping: 18, stiffness: 80}});
  const zoom = interpolate(f, [0, 90], [1, 1.12], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: interpolate(frame, [78, 92, 140, 156], [0, 1, 1, 0]), justifyContent: 'center', alignItems: 'center'}}>
      <div style={{transform: `scale(${zoom})`, direction: 'rtl', textAlign: 'center', fontFamily: 'KufiBlack'}}>
        <div style={{fontSize: 150, lineHeight: 1.2, fontWeight: 900, color: '#ffffff', transform: `translateX(${(1 - inA) * -120}px)`, opacity: inA}}>
          حركة
        </div>
        <div
          style={{
            fontSize: 168,
            lineHeight: 1.15,
            fontWeight: 900,
            transform: `translateX(${(1 - inB) * 140}px)`,
            opacity: inB,
            backgroundImage: 'linear-gradient(100deg,#ffffff 0%,#ffd166 28%,#ff8bd6 48%,#ffffff 68%)',
            backgroundSize: '320% 100%',
            backgroundPosition: `${sweep}% 0`,
            WebkitBackgroundClip: 'text',
            color: 'transparent',
          }}
        >
          حقيقية
        </div>
        <div
          style={{
            margin: '18px auto 0',
            height: 12,
            width: interpolate(underline, [0, 1], [0, 620]),
            borderRadius: 8,
            background: 'linear-gradient(90deg,#7fe7ff,#ff8bd6)',
            boxShadow: '0 0 30px rgba(127,231,255,0.8)',
          }}
        />
      </div>
      <div style={{position: 'absolute', bottom: 250, display: 'flex', alignItems: 'flex-end', gap: 14, height: 220}}>
        {new Array(21).fill(0).map((_, i) => {
          const h = 40 + 170 * Math.abs(Math.sin(f * 0.16 + i * 0.55));
          return (
            <div
              key={i}
              style={{
                width: 20,
                height: h,
                borderRadius: 10,
                background: i % 2 === 0 ? 'linear-gradient(180deg,#7fe7ff,#3f6bff)' : 'linear-gradient(180deg,#ffd166,#ff6b6b)',
                opacity: 0.9,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{label: string; delay: number; frame: number; fps: number; accent: string}> = ({
  label,
  delay,
  frame,
  fps,
  accent,
}) => {
  const s = spring({frame: frame - delay, fps, config: {damping: 12, mass: 0.6, stiffness: 120}});
  return (
    <div
      style={{
        transform: `perspective(900px) rotateX(${(1 - s) * 80}deg) translateY(${(1 - s) * 70}px)`,
        opacity: Math.min(1, s * 1.5),
        padding: '30px 46px',
        borderRadius: 26,
        border: `2px solid ${accent}`,
        background: 'rgba(10,14,30,0.72)',
        boxShadow: `0 18px 60px ${accent}33, inset 0 0 40px ${accent}18`,
        color: '#eaf1ff',
        fontFamily: 'NotoArabic',
        fontSize: 58,
        fontWeight: 700,
        letterSpacing: 0.5,
      }}
    >
      {label}
    </div>
  );
};

const BeatStack: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const f = frame - 152;
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(frame, [152, 166, 216, 230], [0, 1, 1, 0]),
        justifyContent: 'center',
        alignItems: 'center',
        gap: 34,
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          fontFamily: 'NotoArabic',
          fontSize: 46,
          color: '#9fb0d0',
          direction: 'rtl',
          opacity: interpolate(f, [0, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        أدوات مجانية بتشتغل بكود
      </div>
      <Chip label="Remotion" delay={8} frame={frame} fps={fps} accent="#7fe7ff" />
      <Chip label="Motion Canvas" delay={18} frame={frame} fps={fps} accent="#ffd166" />
      <Chip label="FFmpeg" delay={28} frame={frame} fps={fps} accent="#ff8bd6" />
    </AbsoluteFill>
  );
};

const BeatEnd: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const f = frame - 226;
  const s1 = spring({frame: f, fps, config: {damping: 14, stiffness: 100}});
  const s2 = spring({frame: f - 12, fps, config: {damping: 12, stiffness: 120}});
  const ring = interpolate(f, [0, 74], [0, 260], {extrapolateRight: 'clamp'});
  const glow = 0.4 + 0.35 * Math.sin(f / 9);
  return (
    <AbsoluteFill style={{opacity: interpolate(frame, [226, 240], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), justifyContent: 'center', alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: '50%',
          border: '3px solid rgba(127,231,255,0.35)',
          transform: `rotate(${ring}deg) scale(${0.85 + 0.15 * s1})`,
          boxShadow: `0 0 ${80 * glow}px rgba(127,231,255,${0.25 * glow})`,
        }}
      />
      <div
        style={{
          width: 620,
          height: 620,
          borderRadius: '50%',
          border: '2px dashed rgba(255,209,102,0.45)',
          position: 'absolute',
          transform: `rotate(${-ring * 1.6}deg)`,
        }}
      />
      <div style={{direction: 'rtl', textAlign: 'center', fontFamily: 'KufiBlack', transform: `scale(${0.8 + 0.2 * s1})`}}>
        <div style={{fontSize: 84, color: '#ffffff', fontWeight: 900, opacity: s1}}>اتعملت بكود</div>
        <div style={{fontSize: 62, marginTop: 16, color: '#7fe7ff', fontFamily: 'NotoArabic', fontWeight: 700, opacity: s2, transform: `translateY(${(1 - s2) * 30}px)`}}>
          GitHub + Remotion
        </div>
        <div
          style={{
            marginTop: 44,
            display: 'inline-block',
            padding: '20px 44px',
            borderRadius: 999,
            background: 'linear-gradient(90deg,#ffd166,#ff8bd6)',
            color: '#0a0d1a',
            fontSize: 52,
            fontWeight: 900,
            fontFamily: 'NotoArabic',
            transform: `scale(${s2})`,
          }}
        >
          <span dir="ltr">100%</span> مجاني
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Proof: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ready = useFonts();
  if (!ready) {
    return <AbsoluteFill style={{backgroundColor: '#05060f'}} />;
  }
  return (
    <AbsoluteFill style={{backgroundColor: '#05060f', overflow: 'hidden'}}>
      <Background frame={frame} />
      <Particles frame={frame} count={70} />
      <BeatStatic frame={frame} fps={fps} />
      <BeatMotion frame={frame} fps={fps} />
      <BeatStack frame={frame} fps={fps} />
      <BeatEnd frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
