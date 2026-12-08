import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background, Particles, ar, useFonts} from './lib';

const GOLD = '#ffd166';
const CYAN = '#7fe7ff';
const PINK = '#ff8bd6';

const fade = (frame: number, from: number, to: number, inDur = 10, outDur = 10) => {
  const a = interpolate(frame, [from, from + inDur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const b = interpolate(frame, [to - outDur, to], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return Math.min(a, b);
};

const count = (frame: number, start: number, dur: number, target: number) =>
  Math.round(
    interpolate(frame, [start, start + dur], [0, target], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    })
  );

const pop = (frame: number, fps: number, start: number) =>
  spring({frame: frame - start, fps, config: {damping: 12, mass: 0.6, stiffness: 120}});

const BigNumber: React.FC<{value: number; unit: string; color: string; size?: number; sub?: string}> = ({
  value,
  unit,
  color,
  size = 210,
  sub,
}) => (
  <div style={{textAlign: 'center', direction: 'rtl'}}>
    <div style={{fontFamily: 'KufiBlack', fontSize: size, lineHeight: 1, color, textShadow: `0 0 60px ${color}55`}}>
      {ar(value)}
    </div>
    <div style={{fontFamily: 'NotoArabic', fontSize: 62, color: '#eaf1ff', marginTop: 6}}>{unit}</div>
    {sub ? <div style={{fontFamily: 'NotoArabic', fontSize: 40, color: '#9fb0d0', marginTop: 18}}>{sub}</div> : null}
  </div>
);

const LoafRow: React.FC<{frame: number; fps: number; start: number; n: number; color: string}> = ({
  frame,
  fps,
  start,
  n,
  color,
}) => (
  <div style={{display: 'flex', gap: 16, justifyContent: 'center', marginTop: 44, direction: 'ltr'}}>
    {new Array(n).fill(0).map((_, i) => {
      const s = pop(frame, fps, start + i * 3);
      return (
        <div
          key={i}
          style={{
            width: 54,
            height: 40,
            borderRadius: '50% 50% 42% 42%',
            background: `linear-gradient(180deg,${color},${color}66)`,
            transform: `translateY(${(1 - s) * 60}px) scale(${0.6 + 0.4 * s})`,
            opacity: s,
            boxShadow: `0 8px 24px ${color}44`,
          }}
        />
      );
    })}
  </div>
);


const Column: React.FC<{value: number; unit: string; label: string; h: number; color: string}> = ({
  value,
  unit,
  label,
  h,
  color,
}) => (
  <div style={{width: 320, position: 'relative', height: h + 210}}>
    <div style={{position: 'absolute', bottom: h + 70, left: 0, right: 0, textAlign: 'center'}}>
      <div style={{fontFamily: 'KufiBlack', fontSize: 96, color}}>{ar(value)}</div>
      <div style={{fontFamily: 'NotoArabic', fontSize: 36, color: '#cfdcf5'}}>{unit}</div>
    </div>
    <div
      style={{
        position: 'absolute',
        bottom: 56,
        left: '50%',
        marginLeft: -95,
        width: 190,
        height: h,
        borderRadius: 18,
        background: `linear-gradient(180deg,${color},${color}33)`,
        boxShadow: `0 0 40px ${color}55`,
      }}
    />
    <div
      style={{
        position: 'absolute',
        bottom: 6,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: 'NotoArabic',
        fontSize: 34,
        color: '#9fb0d0',
      }}
    >
      {label}
    </div>
  </div>
);

const Captions: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const caps = [
    {from: 8, to: 117, text: 'في مصر بنخبز ٢٧٥ مليون رغيف في اليوم'},
    {from: 117, to: 189, text: 'يعني حوالي ١٠٠ مليار رغيف في السنة'},
    {from: 189, to: 243, text: 'والرغيف بيتباع بـ٢٠ قرش'},
    {from: 243, to: 282, text: 'لكن تكلفته الحقيقية بتعدي ١٣٥ قرش'},
    {from: 282, to: 403, text: 'يعني انت بتدفع سدس تمنه بس'},
    {from: 403, to: 567, text: 'والدولة بتحط في دعم الخبز لوحده حوالي ٩١ مليار جنيه كل سنة'},
    {from: 567, to: 650, text: 'عشان كده أي زيادة في سعر الرغيف بتبقى خبر كبير'},
  ];
  const active = caps.find((c) => frame >= c.from && frame < c.to);
  if (!active) return null;
  const s = spring({frame: frame - active.from, fps, config: {damping: 16, stiffness: 140}});
  return (
    <div style={{position: 'absolute', bottom: 190, left: 60, right: 60, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          direction: 'rtl',
          textAlign: 'center',
          fontFamily: 'NotoArabic',
          fontSize: 46,
          lineHeight: 1.5,
          color: '#ffffff',
          background: 'rgba(8,12,26,0.72)',
          border: '1px solid rgba(127,231,255,0.35)',
          borderRadius: 26,
          padding: '20px 32px',
          transform: `translateY(${(1 - s) * 26}px)`,
          opacity: s,
          boxShadow: '0 16px 50px rgba(0,0,0,0.45)',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

export const Bread: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ready = useFonts();
  const total = 696;

  if (!ready) return <AbsoluteFill style={{backgroundColor: '#05060f'}} />;

  const b1 = fade(frame, 0, 130);
  const b2 = fade(frame, 117, 200);
  const b3 = fade(frame, 186, 410);
  const b4 = fade(frame, 400, 575);
  const b5 = fade(frame, 565, total, 12, 6);

  const d275 = count(frame, 26, 40, 275);
  const d100 = count(frame, 124, 34, 100);
  const d20 = count(frame, 196, 26, 20);
  const d135 = count(frame, 250, 26, 135);
  const d91 = count(frame, 412, 44, 91);

  const frac = pop(frame, fps, 292);
  const sweep = interpolate(frame, [4, 46], [180, -60], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: '#05060f', overflow: 'hidden'}}>
      <Background frame={frame} frames={total} />
      <Particles frame={frame} count={50} />
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 8, background: 'rgba(255,255,255,0.08)'}}>
        <div
          style={{
            height: '100%',
            width: `${(frame / total) * 100}%`,
            background: `linear-gradient(90deg,${CYAN},${GOLD},${PINK})`,
          }}
        />
      </div>

      {/* Beat 1 */}
      <AbsoluteFill style={{opacity: b1}}>
        <div
          style={{
            position: 'absolute',
            top: 230,
            left: 0,
            right: 0,
            textAlign: 'center',
            direction: 'rtl',
            transform: `scale(${0.82 + 0.18 * pop(frame, fps, 0)})`,
            opacity: pop(frame, fps, 0),
          }}
        >
          <div
            style={{
              fontFamily: 'KufiBlack',
              fontSize: 150,
              fontWeight: 900,
              backgroundImage: `linear-gradient(100deg,#ffffff 0%,${GOLD} 30%,${PINK} 50%,#ffffff 70%)`,
              backgroundSize: '320% 100%',
              backgroundPosition: `${sweep}% 0`,
              WebkitBackgroundClip: 'text',
              color: 'transparent',
            }}
          >
            رغيف العيش
          </div>
          <div
            style={{
              display: 'inline-block',
              marginTop: 22,
              padding: '12px 34px',
              borderRadius: 999,
              border: `2px solid ${CYAN}`,
              color: CYAN,
              fontFamily: 'NotoArabic',
              fontSize: 40,
              transform: `scale(${pop(frame, fps, 12)})`,
            }}
          >
            بالأرقام
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            top: 650,
            left: 0,
            right: 0,
            opacity: interpolate(frame, [26, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          }}
        >
          <BigNumber value={d275} unit="مليون رغيف في اليوم" color={GOLD} />
          <LoafRow frame={frame} fps={fps} start={30} n={7} color={GOLD} />
        </div>
      </AbsoluteFill>

      {/* Beat 2 */}
      <AbsoluteFill style={{opacity: b2, justifyContent: 'center', alignItems: 'center'}}>
        <div style={{marginTop: 40}}>
          <BigNumber value={d100} unit="مليار رغيف في السنة" color={CYAN} />
        </div>
        <LoafRow frame={frame} fps={fps} start={126} n={9} color={CYAN} />
      </AbsoluteFill>

      {/* Beat 3 */}
      <AbsoluteFill style={{opacity: b3}}>
        <div
          style={{
            position: 'absolute',
            top: 250,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: 'KufiBlack',
            fontSize: 88,
            color: '#ffffff',
            direction: 'rtl',
            opacity: interpolate(frame, [190, 206], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          }}
        >
          سعره وتكلفته
        </div>
        <div
          style={{
            position: 'absolute',
            top: 430,
            left: 40,
            right: 40,
            height: 700,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-around',
            direction: 'rtl',
          }}
        >
          <Column value={d20} unit="قرش" label="سعره في السوق" h={190} color={CYAN} />
          <Column value={d135} unit="قرش" label="تكلفته الحقيقية" h={470} color={GOLD} />
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 330,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${frac})`,
            opacity: frac,
          }}
        >
          <div
            style={{
              padding: '22px 46px',
              borderRadius: 26,
              background: 'rgba(255,139,214,0.16)',
              border: `2px solid ${PINK}`,
              fontFamily: 'KufiBlack',
              fontSize: 66,
              color: '#ffffff',
              direction: 'rtl',
            }}
          >
            انت بتدفع <span style={{color: PINK}}>١</span> من <span style={{color: PINK}}>٦</span>
          </div>
        </div>
      </AbsoluteFill>

      {/* Beat 4 */}
      <AbsoluteFill style={{opacity: b4, justifyContent: 'center', alignItems: 'center'}}>
        <div
          style={{
            fontFamily: 'NotoArabic',
            fontSize: 56,
            color: '#cfdcf5',
            direction: 'rtl',
            marginBottom: 10,
            opacity: interpolate(frame, [406, 424], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          }}
        >
          دعم الخبز في السنة
        </div>
        <BigNumber value={d91} unit="مليار جنيه" color={GOLD} size={230} />
        <div style={{display: 'flex', gap: 10, marginTop: 50, justifyContent: 'center', flexWrap: 'wrap', width: 780}}>
          {new Array(28).fill(0).map((_, i) => {
            const s = pop(frame, fps, 418 + i * 2);
            return (
              <div
                key={i}
                style={{
                  width: 74,
                  height: 74,
                  borderRadius: '50%',
                  background: `radial-gradient(circle at 32% 28%, #ffe9a8, ${GOLD} 55%, #b8860b 100%)`,
                  transform: `translateY(${(1 - s) * -70}px) scale(${0.4 + 0.6 * s})`,
                  opacity: s,
                  boxShadow: '0 10px 26px rgba(255,209,102,0.35)',
                }}
              />
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Beat 5 */}
      <AbsoluteFill style={{opacity: b5, justifyContent: 'center', alignItems: 'center'}}>
        <div
          style={{
            position: 'absolute',
            width: 760,
            height: 760,
            borderRadius: '50%',
            border: `3px solid ${CYAN}44`,
            transform: `rotate(${interpolate(frame, [570, 696], [0, 220], {extrapolateRight: 'clamp'})}deg)`,
          }}
        />
        <div
          style={{
            width: 620,
            height: 620,
            borderRadius: '50%',
            border: `2px dashed ${GOLD}66`,
            position: 'absolute',
            transform: `rotate(${interpolate(frame, [570, 696], [0, -320], {extrapolateRight: 'clamp'})}deg)`,
          }}
        />
        <div style={{direction: 'rtl', textAlign: 'center'}}>
          <div
            style={{
              display: 'inline-block',
              padding: '18px 44px',
              borderRadius: 999,
              border: `2px solid ${GOLD}`,
              fontFamily: 'KufiBlack',
              fontSize: 74,
              color: '#ffffff',
              transform: `scale(${pop(frame, fps, 572)})`,
            }}
          >
            فضول بالمصري
          </div>
          <div
            style={{
              marginTop: 46,
              fontFamily: 'NotoArabic',
              fontSize: 52,
              color: CYAN,
              opacity: interpolate(frame, [584, 600], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
            }}
          >
            متابعة عشان تعرف أكتر
          </div>
          <div
            style={{
              marginTop: 60,
              fontFamily: 'NotoArabic',
              fontSize: 26,
              lineHeight: 1.6,
              color: '#8fa2c4',
              maxWidth: 760,
              opacity: interpolate(frame, [592, 610], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
            }}
          >
            المصادر: تصريح رئيس الوزراء · وزارة التموين (ديسمبر ٢٠٢٤) · اليوم السابع
          </div>
        </div>
      </AbsoluteFill>

      <Captions frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
