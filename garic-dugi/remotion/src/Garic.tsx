import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {F} from './theme';
import SUBS from './subs.json';

// Dugi video 1920×1080: Vladimir Garić, vatrogasac iz Bariča.
export const FPS = 30;
export const DUR = 414;
const W = 1920;
const H = 1080;
const RED = '#D0392B';
const FIRE = '#F28C28';
const GOLD = '#E8B54A';
const WHITE = '#FFFFFF';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const sec = (s: number) => Math.round(s * FPS);

// ---------- osnovni slojevi ----------
const Shade: React.FC<{o?: number}> = ({o = 1}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,${0.55 * o}) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,${0.85 * o}) 100%)`}} />
);
const Dark: React.FC<{o?: number}> = ({o = 0.5}) => <AbsoluteFill style={{background: `rgba(4,4,6,${o})`}} />;
const Credit: React.FC<{t: string}> = ({t}) => (
  <div style={{position: 'absolute', top: 30, right: 40, fontFamily: F.sans, fontWeight: 600, fontSize: 22, color: 'rgba(255,255,255,.7)', textShadow: '0 2px 8px #000'}}>{t}</div>
);

type Look = {gray?: number; dim?: number; zoom?: [number, number]; pan?: [number, number]; pos?: string};
// fotografija: zamućena kopija preko celog kadra + oštra slika (contain) ili cela (cover)
const Photo: React.FC<{src: string; dur: number; fit?: 'cover' | 'contain'; credit?: string} & Look> = ({src, dur, fit = 'cover', credit, gray = 0, dim = 0.15, zoom = [1.04, 1.16], pan = [0, 0], pos = '50% 40%'}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur * FPS], [0, 1], clamp);
  const z = zoom[0] + (zoom[1] - zoom[0]) * p;
  const x = pan[0] + (pan[1] - pan[0]) * p;
  const flt = `grayscale(${gray}) brightness(${1 - dim}) contrast(1.06)`;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {fit === 'contain' && <Img src={staticFile(src)} style={{position: 'absolute', inset: -80, width: W + 160, height: H + 160, objectFit: 'cover', filter: `blur(46px) brightness(.35) grayscale(${gray})`}} />}
      <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: W, height: H, objectFit: fit, objectPosition: pos, transform: `scale(${z}) translateX(${x}px)`, filter: flt}} />
      {credit && <Credit t={credit} />}
    </AbsoluteFill>
  );
};

const Video: React.FC<{src: string; dur: number; credit?: string; start?: number; rate?: number} & Look> = ({src, dur, credit, start = 0, rate = 1, gray = 0, dim = 0.3, zoom = [1.02, 1.1]}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], zoom, clamp);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(src)} startFrom={sec(start)} playbackRate={rate} muted style={{width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, filter: `grayscale(${gray}) brightness(${1 - dim}) contrast(1.08)`}} />
      {credit && <Credit t={credit} />}
    </AbsoluteFill>
  );
};

const Shake: React.FC<{at?: number; amp?: number; children: React.ReactNode}> = ({at = 0, amp = 26, children}) => {
  const f = useCurrentFrame() - sec(at);
  const k = f < 0 ? 0 : interpolate(f, [0, 18], [1, 0], clamp);
  return <AbsoluteFill style={{transform: `translate(${Math.sin(f * 2.3) * amp * k}px, ${Math.cos(f * 3.1) * amp * 0.7 * k}px)`}}>{children}</AbsoluteFill>;
};

const Flash: React.FC<{at: number; c?: string}> = ({at, c = '#FFF3DD'}) => {
  const f = useCurrentFrame() - sec(at);
  const o = interpolate(f, [0, 2, 14], [0, 1, 0], clamp);
  return <AbsoluteFill style={{background: c, opacity: o, mixBlendMode: 'screen'}} />;
};

// „film burn" za sećanja: topla svetlost koja prelazi preko kadra
const Burn: React.FC<{dur?: number}> = ({dur = 1.4}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur * FPS], [-0.4, 1.4], clamp);
  const o = interpolate(f, [0, 8, dur * FPS], [0, 0.85, 0], clamp);
  return <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 90% at ${p * 100}% 50%, rgba(255,150,60,.95), rgba(255,80,20,.4) 40%, rgba(0,0,0,0) 70%)`, mixBlendMode: 'screen', opacity: o}} />;
};

const fadeIn = (f: number, d: number, l = 12) => interpolate(f, [sec(d), sec(d) + l], [0, 1], clamp);

// ---------- tekstovi ----------
const Kicker: React.FC<{t: string; c?: string}> = ({t, c = RED}) => (
  <div style={{display: 'inline-block', background: c, color: WHITE, fontFamily: F.sans, fontWeight: 800, fontSize: 30, letterSpacing: 5, padding: '8px 18px'}}>{t}</div>
);

const Big: React.FC<{a: string; b?: string; k?: string; kc?: string; d?: number; size?: number; top?: number; left?: number; center?: boolean}> = ({a, b, k, kc, d = 0, size = 130, top = 300, left = 110, center}) => {
  const f = useCurrentFrame();
  const s = (x: number) => spring({frame: f - sec(d) - x, fps: FPS, config: {damping: 14, stiffness: 160}});
  const st = (x: number): React.CSSProperties => ({opacity: Math.min(1, s(x) * 1.6), transform: `translateY(${(1 - s(x)) * 50}px)`});
  return (
    <div style={{position: 'absolute', top, left: center ? 0 : left, right: center ? 0 : 80, textAlign: center ? 'center' : 'left'}}>
      {k && <div style={st(0)}><Kicker t={k} c={kc} /></div>}
      <div style={{...st(4), fontFamily: F.disp, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -3, color: WHITE, marginTop: 18, textShadow: '0 10px 50px rgba(0,0,0,.85)'}}>{a}</div>
      {b && <div style={{...st(9), fontFamily: F.disp, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -3, color: FIRE, textShadow: '0 10px 50px rgba(0,0,0,.85)'}}>{b}</div>}
    </div>
  );
};

const Quote: React.FC<{t: React.ReactNode; who: string; d?: number; size?: number; typed?: boolean; top?: number}> = ({t, who, d = 0, size = 78, typed, top = 250}) => {
  const f = useCurrentFrame();
  const a = fadeIn(f, d, 16);
  const txt = typeof t === 'string' && typed ? t.slice(0, Math.floor(interpolate(f, [sec(d), sec(d) + t.length * 2.2], [0, t.length], clamp))) : t;
  return (
    <div style={{position: 'absolute', top, left: 160, right: 160, opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 200, lineHeight: 0.55, color: FIRE}}>“</div>
      <div style={{fontFamily: F.disp, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: -1, color: WHITE, textShadow: '0 8px 40px rgba(0,0,0,.9)'}}>{txt}</div>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 32, color: 'rgba(255,255,255,.8)', marginTop: 28}}>— {who}</div>
    </div>
  );
};

const Stamp: React.FC<{t: string; d?: number; c?: string; top?: number; size?: number; rot?: number}> = ({t, d = 0, c = RED, top = 470, size = 110, rot = -8}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f - sec(d), fps: FPS, config: {damping: 9, stiffness: 220}});
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 2), border: `10px solid ${c}`, color: c, fontFamily: F.disp, fontWeight: 900, fontSize: size, letterSpacing: 6, padding: '4px 36px', background: 'rgba(0,0,0,.45)'}}>{t}</div>
    </div>
  );
};

const Lower: React.FC<{a: string; b?: string; d?: number}> = ({a, b, d = 0}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f - sec(d), fps: FPS, config: {damping: 16, stiffness: 140}});
  return (
    <div style={{position: 'absolute', left: 90, bottom: 250, transform: `translateX(${(1 - s) * -700}px)`, opacity: s}}>
      <div style={{background: RED, height: 8, width: 120, marginBottom: 14}} />
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 64, color: WHITE, letterSpacing: -1, textShadow: '0 6px 30px #000'}}>{a}</div>
      {b && <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,.88)', marginTop: 6, textShadow: '0 4px 20px #000'}}>{b}</div>}
    </div>
  );
};

const Note: React.FC<{t: string; d?: number}> = ({t, d = 0}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 90, top: 60, opacity: fadeIn(f, d), fontFamily: F.sans, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: GOLD, background: 'rgba(0,0,0,.55)', padding: '6px 14px'}}>{t}</div>;
};

// ---------- posebni grafički elementi ----------
const Clock: React.FC<{t: string; date?: string; d?: number}> = ({t, date, d = 0}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f - sec(d), fps: FPS, config: {damping: 12, stiffness: 120}});
  const blink = Math.floor(f / 15) % 2 === 0 ? 1 : 0.25;
  const [hh, mm] = t.split(':');
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: s, transform: `scale(${0.85 + 0.15 * s})`}}>
      {date && <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, letterSpacing: 12, color: FIRE, marginBottom: 10}}>{date}</div>}
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 300, color: WHITE, lineHeight: 1, textShadow: `0 0 60px rgba(242,140,40,.55)`}}>
        {hh}<span style={{opacity: blink}}>:</span>{mm}
      </div>
    </AbsoluteFill>
  );
};

// šematski prikaz Blokova A i B (nije mapa terena)
const Blocks: React.FC<{mode: 'hook' | 'saved' | 'question'; d?: number}> = ({mode, d = 0}) => {
  const f = useCurrentFrame() - sec(d);
  const ap = interpolate(f, [0, 20], [0, 1], clamp);
  const fireA = interpolate(f, [10, 40], [0, 1], clamp);
  const bIn = interpolate(f, mode === 'hook' ? [130, 160] : [0, 20], [0, 1], clamp);
  const arrow = mode === 'hook' ? interpolate(f, [190, 240], [0, 1], clamp) : mode === 'saved' ? interpolate(f, [40, 90], [0, 0.55], clamp) : 0.4;
  const wall = mode === 'saved' ? spring({frame: f - 380, fps: FPS, config: {damping: 10, stiffness: 160}}) : 0;
  const pulse = 0.6 + 0.4 * Math.sin(f / 5);
  const box = (x: number, label: string, sub: string, hot: number, c: string, o: number) => (
    <div style={{position: 'absolute', left: x, top: 270, width: 560, height: 380, opacity: o, border: `6px solid ${c}`, background: `rgba(${hot > 0 ? '208,57,43' : '20,20,24'},${0.25 + 0.35 * hot * pulse})`, boxShadow: hot > 0 ? `0 0 ${120 * hot * pulse}px rgba(242,90,30,.8)` : 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 110, color: WHITE}}>{label}</div>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: c, letterSpacing: 3, marginTop: 8, textAlign: 'center', padding: '0 30px'}}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #1a1412, #050505 70%)', opacity: ap}}>
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)', backgroundSize: '60px 60px'}} />
      {box(220, 'BLOK A', 'POŽAR', fireA, FIRE, 1)}
      {box(1140, 'BLOK B', mode === 'hook' ? 'STOTINE TONA EKSPLOZIVA' : 'DALEKO PUNIJI EKSPLOZIVOM', 0, mode === 'saved' && wall > 0.5 ? '#3FB27F' : RED, bIn)}
      <div style={{position: 'absolute', left: 800, top: 440, width: 320 * arrow, height: 18, background: `linear-gradient(90deg, ${FIRE}, ${RED})`, boxShadow: `0 0 30px ${FIRE}`}} />
      {arrow > 0.95 && mode === 'hook' && <div style={{position: 'absolute', left: 1100, top: 410, width: 0, height: 0, borderTop: '40px solid transparent', borderBottom: '40px solid transparent', borderLeft: `50px solid ${RED}`}} />}
      {mode === 'saved' && wall > 0 && <div style={{position: 'absolute', left: 1035, top: 240, width: 34, height: 440, background: '#3FB27F', transform: `scaleY(${wall})`, boxShadow: '0 0 40px #3FB27F'}} />}
      {mode === 'question' && <div style={{position: 'absolute', left: 1140, top: 120, width: 560, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 120, color: RED, opacity: 0.6 + 0.4 * pulse}}>?</div>}
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.5)', letterSpacing: 2}}>ŠEMATSKI PRIKAZ · NIJE MAPA TERENA</div>
    </AbsoluteFill>
  );
};

// pet vatrogasaca: siluete, četiri povređena, jedan se gasi
const Figure: React.FC<{c: string}> = ({c}) => (
  <svg width={150} height={300} viewBox="0 0 150 300">
    <ellipse cx={75} cy={42} rx={44} ry={16} fill={c} />
    <circle cx={75} cy={60} r={28} fill={c} />
    <path d="M30 100 Q75 82 120 100 L132 200 L112 200 L110 290 L84 290 L80 210 L70 210 L66 290 L40 290 L38 200 L18 200 Z" fill={c} />
    <rect x={30} y={150} width={90} height={10} fill={GOLD} opacity={0.8} />
  </svg>
);
const Five: React.FC<{d?: number; hurtAt?: number; goneAt?: number}> = ({d = 0, hurtAt = 999, goneAt = 999}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', gap: 70}}>
      {[0, 1, 2, 3, 4].map((i) => {
        const s = spring({frame: f - sec(d) - i * 5, fps: FPS, config: {damping: 14, stiffness: 140}});
        const isOne = i === 2;
        const gone = isOne ? interpolate(f, [sec(goneAt), sec(goneAt) + 40], [1, 0.08], clamp) : 1;
        const hurt = !isOne && f > sec(hurtAt) + i * 4;
        return (
          <div key={i} style={{opacity: s * gone, transform: `translateY(${(1 - s) * 80}px)`, position: 'relative'}}>
            <Figure c={isOne && f > sec(goneAt) ? '#666' : '#EDEDED'} />
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, rgba(242,140,40,.25), transparent 70%)'}} />
            {hurt && <div style={{position: 'absolute', top: -46, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: WHITE, background: RED, padding: '4px 0'}}>POVREĐEN</div>}
          </div>
        );
      })}
    </div>
  );
};

const Phone: React.FC<{d?: number}> = ({d = 0}) => {
  const f = useCurrentFrame();
  const msg = (at: number, t: string, me: boolean) => {
    const s = spring({frame: f - sec(at), fps: FPS, config: {damping: 14, stiffness: 180}});
    return (
      <div style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: 470, opacity: s, transform: `translateY(${(1 - s) * 30}px)`, background: me ? '#2B6BE8' : '#2A2A2E', color: WHITE, fontFamily: F.sans, fontWeight: 500, fontSize: 30, lineHeight: 1.3, padding: '18px 24px', borderRadius: 26}}>{t}</div>
    );
  };
  return (
    <div style={{position: 'absolute', left: 1180, top: 110, width: 600, height: 860, background: '#0D0D10', borderRadius: 60, border: '10px solid #222', boxShadow: '0 40px 120px rgba(0,0,0,.9)', padding: '90px 34px', display: 'flex', flexDirection: 'column', gap: 24, opacity: fadeIn(f, d)}}>
      <div style={{position: 'absolute', top: 30, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 28, color: '#aaa'}}>Vlada</div>
      {msg(d + 1.6, 'Sutra ne idi sama kod lekara. Pozovi me, idem sa tobom.', false)}
      {msg(d + 9.4, 'Nema potrebe, mogu sama.', true)}
      <div style={{flex: 1}} />
      <div style={{fontFamily: F.sans, fontSize: 22, color: '#777', textAlign: 'center'}}>rekonstrukcija prema rečima majke</div>
    </div>
  );
};

const Names: React.FC<{times: number[]}> = ({times}) => {
  const f = useCurrentFrame();
  const names = ['VLADIMIR GARIĆ', 'SRĐAN SPASIĆ', 'MARKO SIMOVIĆ', 'ALEKSANDAR UROŠEVIĆ', 'JUGOSLAV STOILJKOVIĆ'];
  return (
    <div style={{position: 'absolute', left: 160, top: 170, display: 'flex', flexDirection: 'column', gap: 22}}>
      {names.map((n, i) => {
        const s = spring({frame: f - sec(times[i]), fps: FPS, config: {damping: 12, stiffness: 200}});
        const first = i === 0;
        return (
          <div key={n} style={{display: 'flex', alignItems: 'center', gap: 26, opacity: s, transform: `translateX(${(1 - s) * -200}px)`}}>
            <div style={{width: 18, height: 96, background: first ? '#000' : RED, border: first ? '3px solid #fff' : 'none'}} />
            <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 86, color: WHITE, letterSpacing: -1, textShadow: '0 6px 30px #000'}}>{n}</div>
            {first && <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 28, color: GOLD, letterSpacing: 3}}>† POGINUO</div>}
          </div>
        );
      })}
    </div>
  );
};

const Counter: React.FC<{to: number; d?: number; label: string; plus?: boolean; suf?: string; c?: string}> = ({to, d = 0, label, plus, suf = '', c = WHITE}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [sec(d), sec(d) + 40], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const v = Math.round(to * p).toLocaleString('de-DE');
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: fadeIn(f, d, 8)}}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 280, color: c, lineHeight: 1, textShadow: '0 10px 60px rgba(0,0,0,.9)', fontVariantNumeric: 'tabular-nums'}}>{plus ? 'više od ' : ''}{v}{suf}</div>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, letterSpacing: 8, color: FIRE, marginTop: 10, textShadow: '0 4px 20px #000'}}>{label}</div>
    </AbsoluteFill>
  );
};


// ventil: točak koji se zatvara, i pravci širenja požara
const Valve: React.FC = () => {
  const f = useCurrentFrame();
  const rot = interpolate(f, [10, 200], [0, -540], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const a = fadeIn(f, 0, 14);
  const dir = (at: number, t: string, y: number) => {
    const s = spring({frame: f - sec(at), fps: FPS, config: {damping: 14, stiffness: 160}});
    return (
      <div style={{position: 'absolute', left: 1050, top: y, display: 'flex', alignItems: 'center', gap: 24, opacity: s, transform: `translateX(${(1 - s) * 80}px)`}}>
        <div style={{width: 160 * s, height: 12, background: `linear-gradient(90deg, ${FIRE}, ${RED})`}} />
        <div style={{width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderLeft: `30px solid ${RED}`}} />
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 70, color: WHITE, textShadow: '0 6px 30px #000'}}>{t}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{opacity: a}}>
      <div style={{position: 'absolute', left: 260, top: 250, width: 560, height: 560, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 0 40px rgba(242,90,30,.6))'}}>
        <svg width={560} height={560} viewBox="0 0 200 200">
          <circle cx={100} cy={100} r={88} fill="none" stroke={RED} strokeWidth={14} />
          {[0, 60, 120].map((d) => <rect key={d} x={94} y={14} width={12} height={172} fill={RED} transform={`rotate(${d} 100 100)`} />)}
          <circle cx={100} cy={100} r={22} fill="#7a1c14" stroke={RED} strokeWidth={6} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 1050, top: 230}}><Kicker t="CILJ" /><div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 110, color: WHITE, lineHeight: 1, marginTop: 14, letterSpacing: -2, textShadow: '0 8px 40px #000'}}>ZATVORITI<br /><span style={{color: FIRE}}>VENTIL</span></div></div>
      {dir(4.6, 'BLOK B', 600)}
      {dir(6.4, 'KUĆE U BARIČU', 700)}
    </AbsoluteFill>
  );
};

const Accounts: React.FC<{d?: number}> = ({d = 0}) => {
  const f = useCurrentFrame();
  const row = (i: number, a: string, b: string) => {
    const s = spring({frame: f - sec(d) - i * 8, fps: FPS, config: {damping: 14, stiffness: 160}});
    return (
      <div style={{opacity: s, transform: `translateY(${(1 - s) * 30}px)`, background: 'rgba(0,0,0,.6)', borderLeft: `10px solid ${GOLD}`, padding: '18px 30px', marginBottom: 20}}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 32, color: 'rgba(255,255,255,.85)'}}>{a}</div>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 64, color: WHITE}}>{b}</div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: 160, top: 230}}>
      <Kicker t="POMOĆ PORODICAMA IZ BARIČA" c={GOLD} />
      <div style={{height: 30}} />
      {row(0, 'Republika Srbija (namenski račun)', '840-593845-95')}
      {row(1, 'Crveni krst Srbije', '205-32824-71')}
    </div>
  );
};

const End: React.FC<{d?: number}> = ({d = 0}) => {
  const f = useCurrentFrame();
  const a = fadeIn(f, d, 20);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: a}}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 150, color: WHITE, letterSpacing: -3, textShadow: '0 10px 60px #000'}}>HVALA TI, VLADO.</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 60, opacity: fadeIn(f, d + 1.5)}}>
        <Img src={staticFile('logo.png')} style={{width: 90, height: 90, borderRadius: 45}} />
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: WHITE}}>ŠPIJUNKA</div>
      </div>
    </AbsoluteFill>
  );
};

// naslov poglavlja (gore levo) sa brojem
const Chapter: React.FC<{n: string; t: string}> = ({n, t}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f - 4, fps: FPS, config: {damping: 15, stiffness: 150}});
  const out = interpolate(f, [sec(4.5), sec(5.2)], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 90, top: 70, display: 'flex', alignItems: 'center', gap: 18, opacity: s * out, transform: `translateX(${(1 - s) * -300}px)`}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 40, color: FIRE}}>{n}</div>
      <div style={{width: 4, height: 44, background: FIRE}} />
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: WHITE, textShadow: '0 3px 14px #000'}}>{t}</div>
    </div>
  );
};

// titlovi
const Subs: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = (SUBS as {t: string; s: number; e: number}[]).find((x) => x.s <= t && t < x.e + 0.15);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, display: 'flex', justifyContent: 'center'}}>
      <div style={{maxWidth: 1500, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 46, lineHeight: 1.25, color: WHITE, background: 'rgba(0,0,0,.62)', padding: '10px 26px', borderRadius: 8}}>{c.t}</div>
    </div>
  );
};

// ---------- montaža ----------
type Tr = 'fade' | 'flash' | 'zoom' | 'black' | 'burn' | 'cut';
type Beat = {s: number; e: number; tr?: Tr; el: React.ReactNode};
const PX = 'Snimak: Pixabay (ilustracija)';
const KU = 'Foto: Kurir';
const IG = 'Foto: društvene mreže';

const B: Beat[] = [
  // 1 HOOK
  {s: 0, e: 4.8, tr: 'cut', el: <><Photo src="media/noc.jpg" dur={4.8} dim={0.55} zoom={[1.1, 1.2]} /><Dark o={0.35} /><Clock t="03:14" date="BARIČ · 12. DECEMBAR" /></>},
  {s: 4.8, e: 11.9, tr: 'zoom', el: <Blocks mode="hook" />},
  {s: 11.9, e: 19.5, tr: 'flash', el: <Shake at={0.1}><Video src="media/plamen.mp4" dur={7.6} dim={0.25} credit={PX} /><Big k="BLOK B" a="STOTINE TONA" b="EKSPLOZIVA" size={150} top={330} /></Shake>},
  {s: 19.5, e: 29.5, tr: 'fade', el: <><Photo src="media/vatrogasci-baric.jpg" dur={10} dim={0.7} gray={0.4} credit={KU} /><Big k="DOK SVI BEŽE" a="PETORICA KREĆU KA VATRI" size={84} top={150} /><Five d={0.3} hurtAt={4.6} goneAt={7.3} /></>},
  {s: 29.5, e: 38.3, tr: 'flash', el: <><Photo src="media/portret.jpg" dur={8.8} fit="contain" dim={0.1} zoom={[1.0, 1.08]} credit={IG} /><Shade /><Big a="VLADIMIR GARIĆ" b="KRENUO JE KA VATRI" size={110} top={640} d={0.4} /></>},
  // 2 KO JE BIO VLADA
  {s: 38.3, e: 49, tr: 'zoom', el: <><Photo src="media/garic-kurir.jpg" dur={10.7} pos="30% 30%" credit={KU} /><Shade /><Chapter n="01" t="KO JE BIO VLADA" /><Lower a="Vladimir Garić (41)" b="vatrogasac-spasilac · vođa grupe od 2012. · Obrenovac" d={1} /></>},
  {s: 49, e: 53.9, tr: 'fade', el: <><Photo src="media/sa-kolegom.jpg" dur={4.9} fit="contain" credit={IG} /><Shade /></>},
  {s: 53.9, e: 60.6, tr: 'burn', el: <><Video src="media/poplava.mp4" dur={6.7} dim={0.35} credit={PX} /><Big k="2014" a="POPLAVA U OBRENOVCU" b="BIO JE U PRVIM REDOVIMA" size={84} top={300} /><Burn /></>},
  {s: 60.6, e: 72.9, tr: 'fade', el: <><Video src="media/kamion-noc.mp4" dur={12.3} dim={0.45} rate={0.6} credit={PX} /><Big k="OBRENOVČANI PAMTE" a="I MALE STVARI" size={120} top={330} /></>},
  {s: 72.9, e: 80.9, tr: 'fade', el: <><Photo src="media/garic-kurir.jpg" dur={8} dim={0.6} gray={0.3} pos="30% 30%" /><Quote t="Tada sam shvatila kako izgleda herojstvo na delu." who="žena iz Obrenovca, za Kurir" /></>},
  {s: 80.9, e: 86.1, tr: 'burn', el: <><Photo src="media/secanje-cb.png" dur={5.2} fit="contain" gray={1} dim={0.1} /><Big a="SUPRUGA," b="SIN I ĆERKA" size={100} top={380} d={1.6} /><Burn /></>},
  // 3 POSLEDNJA SMENA
  {s: 86.1, e: 90.8, tr: 'zoom', el: <><Video src="media/rotacija.mp4" dur={4.7} dim={0.35} credit={PX} /><Chapter n="02" t="POSLEDNJA SMENA" /><Big k="11. DECEMBAR" a="NOĆNA SMENA" size={130} top={360} /></>},
  {s: 90.8, e: 105.1, tr: 'fade', el: <><Photo src="media/portret.jpg" dur={14.3} fit="contain" dim={0.55} gray={0.6} pos="35% 50%" /><Phone d={0} /><Stamp t="POSLEDNJA PORUKA" d={11.0} top={880} size={60} rot={-4} /></>},
  // 4 NOĆ
  {s: 105.1, e: 109.7, tr: 'black', el: <><Video src="media/zar.mp4" dur={4.6} dim={0.2} /><Chapter n="03" t="NOĆ KADA JE BARIČ GOREO" /><Clock t="03:14" date="12. DECEMBAR" /></>},
  {s: 109.7, e: 117.4, tr: 'fade', el: <><Video src="media/rotacija.mp4" dur={7.7} dim={0.5} start={1} /><Big k="DOJAVA · 03:14" a="EKSPLOZIJA" b="U BLOKU A" size={140} top={300} /></>},
  {s: 117.4, e: 122.8, tr: 'zoom', el: <><Photo src="media/vatrogasci-baric.jpg" dur={5.4} credit={KU} /><Shade /><Lower a="Ekipa iz Obrenovca" b="među prvima na mestu eksplozije" d={0.4} /></>},
  {s: 122.8, e: 128, tr: 'fade', el: <><Photo src="media/kuce.jpg" dur={5.2} credit={IG} /><Shade /></>},
  {s: 128, e: 131.7, tr: 'flash', el: <><Photo src="media/vatra-krst.jpg" dur={3.7} zoom={[1.1, 1.25]} credit={IG} /></>},
  {s: 131.7, e: 136.3, tr: 'fade', el: <><Photo src="media/gasenje.jpg" dur={4.6} fit="contain" credit={IG} /><Shade /></>},
  {s: 136.3, e: 139.9, tr: 'flash', el: <Shake at={0.05} amp={40}><Photo src="media/vatra.png" dur={3.6} fit="contain" zoom={[1.15, 1.3]} credit={IG} /><Stamp t="NOVA EKSPLOZIJA" d={0.3} /></Shake>},
  // 4b VENTIL
  {s: 139.9, e: 149.7, tr: 'burn', el: <Shake at={0.5} amp={14}><Video src="media/zgrada-gasenje.mp4" dur={9.8} dim={0.45} credit={PX} /><Chapter n="04" t="VENTIL" /><Big k="PREMA REČIMA KOLEGA" a="ULAZI U NAJOPASNIJU" b="ZONU" size={110} top={330} d={5.1} /></Shake>},
  {s: 149.7, e: 158.5, tr: 'zoom', el: <><Video src="media/plamen.mp4" dur={8.8} dim={0.75} start={8} /><Valve /></>},
  {s: 158.5, e: 165.8, tr: 'fade', el: <><Photo src="media/baric-vatrogasci.jpg" dur={7.3} credit={KU} /><Shade /><Lower a="Vatrogasci bataljona Voždovac" b="i oni su čuli da je išao da zatvori ventil" d={0.4} /></>},
  {s: 165.8, e: 173.72, tr: 'fade', el: <><Photo src="media/portret.jpg" dur={7.9} fit="contain" gray={0.7} dim={0.5} /><Stamp t="NIJE ZVANIČNO POTVRĐENO" d={0.4} top={200} size={56} rot={-3} /><Big a="ONI U TO" b="NE SUMNJAJU." size={120} top={520} center d={3.2} /></>},
  // 5 BEŽITE
  {s: 173.72, e: 181.82, tr: 'burn', el: <><Photo src="media/secanje-cb.png" dur={8.1} fit="contain" gray={1} dim={0.35} /><Chapter n="05" t="„BEŽITE“" /><Note t="PREMA REČIMA NJEGOVE MAJKE" d={2.5} /></>},
  {s: 181.82, e: 187.02, tr: 'fade', el: <><Video src="media/plamen.mp4" dur={5.2} dim={0.5} start={20} /><Big k="UPOZORENJE" kc={GOLD} a="SLEDI JAČA" b="DETONACIJA" size={130} top={330} /></>},
  {s: 187.02, e: 189.62, tr: 'cut', el: <Shake><AbsoluteFill style={{background: '#0a0000'}} /><Big a="BEŽITE!" size={300} top={300} center /></Shake>},
  {s: 189.62, e: 195.52, tr: 'flash', el: <Shake amp={18}><Photo src="media/noc.jpg" dur={5.9} gray={0.7} dim={0.45} zoom={[1.2, 1.1]} /><Big a="ON JE PAO." size={120} top={400} d={0.3} /></Shake>},
  {s: 195.52, e: 202.02, tr: 'black', el: <><AbsoluteFill style={{background: '#000'}} /><Quote t="Otkopčajte mi košulju. Mnogo mi je vruće." who="Vladimirove reči, prema majci" typed d={0.6} size={92} /></>},
  {s: 202.02, e: 209.52, tr: 'fade', el: <><Video src="media/zar.mp4" dur={7.5} dim={0.1} /><Big k="POSLOVOĐA" a="POKRIO GA JE" b="SVOJIM TELOM" size={120} top={320} /></>},
  {s: 209.52, e: 211.82, tr: 'fade', el: <><Photo src="media/hitna-noc.jpg" dur={2.3} gray={0.8} dim={0.55} credit={IG} /></>},
  {s: 211.82, e: 216.82, tr: 'fade', el: <><Video src="media/sveca-gasi.mp4" dur={5} start={2} dim={0.2} credit={PX} /></>},
  // 6 PET HEROJA
  {s: 216.82, e: 232.12, tr: 'black', el: <><Photo src="media/vatrogasci-baric.jpg" dur={15.3} dim={0.78} gray={0.6} /><Chapter n="06" t="PET HEROJA" /><Names times={[0.0, 1.4, 3.2, 4.9, 6.8]} /></>},
  {s: 232.12, e: 245.52, tr: 'zoom', el: <><Photo src="media/aleksandar.jpg" dur={13.4} pos="30% 30%" credit={KU} /><Shade /><Lower a="Aleksandar Urošević" b="iščašeno koleno · isečena leđa" d={0.6} /><Big a="IZNEO MAJKU" b="I DVOJE DECE" size={96} top={150} left={1000} d={7.0} /></>},
  {s: 245.52, e: 251.72, tr: 'fade', el: <><Video src="media/vatrogasac-kaciga.mp4" dur={6.2} dim={0.2} credit={PX} /><Big k="OTAC I DEDA" a="VATROGASCI" size={130} top={360} left={980} /></>},
  // 7 ŠTA SU SPASLI
  {s: 251.72, e: 269.52, tr: 'zoom', el: <><Blocks mode="saved" /><Chapter n="07" t="ŠTA SU SPASLI" /><Lower a="Luka Čaušić" b="načelnik Sektora za vanredne situacije MUP-a" d={0.3} /><Stamp t="ZAŠTIĆEN" c="#3FB27F" d={15.2} top={200} size={90} /></>},
  {s: 269.52, e: 276.22, tr: 'flash', el: <><Photo src="media/pretraga.jpg" dur={6.7} dim={0.6} credit={KU} /><Counter to={48} label="SPASENIH" d={0.1} /></>},
  {s: 276.22, e: 280.02, tr: 'fade', el: <><Video src="media/hitna-noc.mp4" dur={3.8} dim={0.6} credit={PX} /><Counter to={1700} plus label="POVREĐENIH U BOLNICAMA" d={0} /></>},
  {s: 280.02, e: 286.62, tr: 'fade', el: <><AbsoluteFill style={{background: '#0b0606'}} /><Counter to={26} suf=" s" label="NOVI PACIJENT, PRVIH 12 SATI" d={0.2} c={FIRE} /></>},
  {s: 286.62, e: 289.02, tr: 'black', el: <><Video src="media/sveca.mp4" dur={2.4} dim={0.55} /><Counter to={16} label="POGINULIH" d={0} /></>},
  {s: 289.02, e: 293.92, tr: 'fade', el: <Blocks mode="question" />},
  {s: 293.92, e: 303.82, tr: 'burn', el: <><Photo src="media/portret.jpg" dur={9.9} fit="contain" dim={0.55} gray={0.4} /><Quote t={<>Sprečio je katastrofu nezamislivih razmera. <span style={{color: FIRE}}>I platio je to najvećom cenom.</span></>} who="kolege vatrogasci-spasioci, na sahrani" d={2.6} size={70} /><Burn /></>},
  // 8 PITANJA
  {s: 303.82, e: 308.12, tr: 'zoom', el: <><Photo src="media/posledice.jpg" dur={4.3} dim={0.55} credit={KU} /><Chapter n="08" t="PITANJA BEZ ODGOVORA" /></>},
  {s: 308.12, e: 318.82, tr: 'fade', el: <><Video src="media/dron-c.mp4" dur={10.7} dim={0.7} /><Quote t="Ekipama na ulazu rečeno je da je bezbedno da uđu i gase." who="Dragan Miković, komandant beogradskih vatrogasaca (prema njegovim informacijama)" size={66} d={0.8} /><Stamp t="NIJE ZVANIČNO POTVRĐENO" d={4} top={860} size={44} rot={-3} /></>},
  {s: 318.82, e: 334.32, tr: 'fade', el: <><Photo src="media/secanje-cb.png" dur={15.5} fit="contain" gray={1} dim={0.6} /><Quote t="Požar gase vatrogasci. A ovo su trebalo da rade stručna lica." who="Vladimirova majka" size={66} d={9.4} top={500} /><Big a="„NISU REKLI" b="DA JE EKSPLOZIV.“" size={96} top={110} d={1} /></>},
  {s: 334.32, e: 340.12, tr: 'fade', el: <><Video src="media/dron-b.mp4" dur={5.8} dim={0.5} /><Stamp t="ISTRAGA U TOKU" d={0.4} /></>},
  {s: 340.12, e: 345.82, tr: 'black', el: <><AbsoluteFill style={{background: '#050505'}} /><Big a="KO JE ZNAO" b="ŠTA JE U FABRICI?" size={110} top={200} center /><Big a="KO IM JE REKAO" b="DA UĐU?" size={110} top={560} center d={2.0} /></>},
  // 9 SIRENE
  {s: 345.82, e: 349.92, tr: 'black', el: <><Video src="media/sveca.mp4" dur={4.1} dim={0.35} /><Chapter n="09" t="SIRENE" /><Clock t="14:00" date="17. DECEMBAR" /></>},
  {s: 349.92, e: 355.42, tr: 'burn', el: <><Photo src="media/memorijal.jpg" dur={5.5} fit="contain" dim={0.15} credit={IG} /><Lower a="Novo obrenovačko groblje" b="hiljade ljudi na ispraćaju" d={0.5} /></>},
  {s: 355.42, e: 360.12, tr: 'flash', el: <><Video src="media/kamion-noc.mp4" dur={4.7} dim={0.2} credit={PX} /><Big a="SIRENE" b="ŠIROM SRBIJE" size={150} top={300} /></>},
  {s: 360.12, e: 366.42, tr: 'fade', el: <><Video src="media/rotacija.mp4" dur={6.3} dim={0.25} credit={PX} /><Big a="SVAKI KAMION." b="SVAKA STANICA." size={120} top={330} d={3.3} /></>},
  {s: 366.42, e: 370.12, tr: 'fade', el: <><Video src="media/sveca.mp4" dur={3.7} start={10} dim={0.3} /><Big a="KAPELA JE BILA" b="PREMALA" size={120} top={360} /></>},
  {s: 370.12, e: 383.62, tr: 'burn', el: <><Photo src="media/sa-kolegom.jpg" dur={13.5} fit="contain" gray={1} dim={0.55} /><Quote t={<>Tvoje mesto u stroju ostaje prazno. <span style={{color: FIRE}}>Ali tvoje ime i tvoja dela živeće zauvek.</span></>} who="kolege vatrogasci-spasioci" size={70} d={1.2} /></>},
  // 10 KRAJ
  {s: 383.62, e: 391.52, tr: 'black', el: <><Video src="media/dron-d.mp4" dur={7.9} dim={0.55} /><Big a="PET JE KRENULO" b="KA VATRI." size={130} top={300} /><Big a="JEDAN SE NIJE VRATIO." size={80} top={640} d={4.7} /></>},
  {s: 391.52, e: 399.42, tr: 'fade', el: <><Photo src="media/portret.jpg" dur={7.9} fit="contain" gray={1} dim={0.2} zoom={[1.0, 1.1]} /></>},
  {s: 399.42, e: 407.72, tr: 'fade', el: <><Video src="media/sveca.mp4" dur={8.3} dim={0.6} start={20} /><Accounts d={0.3} /></>},
  {s: 407.72, e: DUR, tr: 'black', el: <><Photo src="media/portret.jpg" dur={6.1} fit="contain" gray={1} dim={0.7} /><End d={0.1} /></>},
];

const X = 8;
const BeatView: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const tr = i === 0 ? 'cut' : b.tr || 'fade';
  let o = 1, sc = 1, blur = 0;
  if (tr === 'fade' || tr === 'burn') o = interpolate(f, [0, X], [0, 1], clamp);
  if (tr === 'zoom') {
    o = interpolate(f, [0, X], [0, 1], clamp);
    sc = interpolate(f, [0, X + 6], [1.25, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    blur = interpolate(f, [0, X], [14, 0], clamp);
  }
  if (tr === 'black') o = interpolate(f, [0, X * 2], [0, 1], clamp);
  if (tr === 'flash' || tr === 'cut') o = 1;
  if (tr === 'fade') sc = interpolate(f, [0, X + 4], [1.04, 1], clamp);
  return (
    <AbsoluteFill style={{opacity: o, transform: `scale(${sc})`, filter: blur ? `blur(${blur}px)` : undefined}}>
      {b.el}
      {tr === 'flash' && <Flash at={0} />}
      {tr === 'burn' && <Burn />}
    </AbsoluteFill>
  );
};

// crni prelaz između poglavlja (kratko zatamnjenje pre 'black' kadra)
export const Garic: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {B.map((b, i) => (
      <Sequence key={i} from={sec(b.s)} durationInFrames={sec(b.e - b.s) + (B[i + 1]?.tr === 'black' ? 0 : X)}>
        <BeatView b={b} i={i} />
      </Sequence>
    ))}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)'}} />
    <Subs />
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);
