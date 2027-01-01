import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import words from './words.json';
export const FPS = 30;
export const DUR = 53.4;
const S = 'Inter, sans-serif', D = '"Inter Display", Inter, sans-serif';
const SPARK = '#FF9A3C', CREAM = '#FFF4E6', DARK = '#15100D';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = Easing.out(Easing.cubic);
const sh = '0 4px 22px rgba(0,0,0,.85), 0 2px 5px rgba(0,0,0,.8)';
type W = {w: string; st: number; en: number; li: number};

const Sparks: React.FC<{n?: number}> = ({n = 22}) => {
  const f = useCurrentFrame();
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{Array.from({length: n}).map((_, i) => {
    const y = 1960 - ((random(`y${i}`) * 2000 + f * (2 + random(`v${i}`) * 4)) % 2000);
    return <circle key={i} cx={random(`x${i}`) * 1080 + Math.sin(f / 22 + i) * 30} cy={y} r={2 + random(`r${i}`) * 5} fill={SPARK} opacity={0.25 + 0.5 * Math.abs(Math.sin(f / 11 + i))} />;
  })}</svg>;
};
const Clip: React.FC<{src: string; dim?: number; sparks?: boolean; from?: number; rate?: number}> = ({src, dim = 0, sparks, from = 0, rate = 1}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: DARK, overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(`media/${src}.mp4`)} startFrom={from} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + f * 0.0004})`}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg,rgba(21,16,13,.7),transparent 30%,transparent 52%,rgba(21,16,13,.9))`}} />
      <AbsoluteFill style={{background: DARK, opacity: dim}} />
      {sparks && <Sparks />}
      <div style={{position: 'absolute', right: 40, top: 150, fontFamily: S, fontSize: 26, fontWeight: 600, color: 'rgba(255,255,255,.85)', background: 'rgba(0,0,0,.5)', padding: '8px 16px', borderRadius: 8}}>ilustracija</div>
    </AbsoluteFill>
  );
};
const Head: React.FC<{a: string; b?: string; top?: number; d?: number; size?: number}> = ({a, b, top = 250, d = 4, size = 112}) => {
  const f = useCurrentFrame(); const p = interpolate(f, [d, d + 12], [0, 1], {...cl, easing: out});
  return <div style={{position: 'absolute', left: 60, width: 960, top, opacity: p, transform: `translateY(${(1 - p) * 40}px)`, fontFamily: D, fontWeight: 800, fontSize: size, lineHeight: 1.05, letterSpacing: -2, color: CREAM, textShadow: sh}}>{a}{b && <div style={{color: SPARK}}>{b}</div>}</div>;
};

const Name: React.FC = () => {
  const f = useCurrentFrame(); const p = spring({frame: f - 26, fps: FPS, config: {damping: 13, stiffness: 120}});
  return <><Clip src="oci" dim={0.12} sparks /><div style={{position: 'absolute', top: 1010, width: 1080, textAlign: 'center', fontFamily: D, fontWeight: 900, fontSize: 250, letterSpacing: -6, color: SPARK, textShadow: '0 0 70px rgba(255,140,40,.65), 0 6px 26px rgba(0,0,0,.9)', opacity: Math.min(1, Math.max(0, p)), transform: `scale(${0.7 + 0.3 * p})`}}>Iskra</div></>;
};
// 200 tačaka = oko 200 životinja; 50 zelenih se vratilo kući
const Count: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [40, 100], [0, 200], {...cl, easing: out}));
  const home = interpolate(f, [155, 190], [0, 50], cl), priv = f > 232;
  const Row = ({c, n: k, t, on}: {c: string; n: string; t: string; on: number}) => <div style={{opacity: interpolate(f, [on, on + 10], [0, 1], cl), display: 'flex', alignItems: 'center', gap: 24, fontFamily: S, fontWeight: 700, fontSize: 46, color: CREAM, marginTop: 22}}><div style={{width: 34, height: 34, borderRadius: 17, background: c}} /><span style={{color: c, fontWeight: 800}}>{k}</span>{t}</div>;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%,#3a2417,#15100D 75%)'}}>
      <div style={{position: 'absolute', top: 230, left: 80, fontFamily: D, fontWeight: 900, fontSize: 210, letterSpacing: -6, color: CREAM, lineHeight: 1}}>oko {n}</div>
      <div style={{position: 'absolute', top: 455, left: 86, fontFamily: S, fontWeight: 600, fontSize: 48, color: '#d9c6b4'}}>pasa i mačaka iz Bariča</div>
      <svg width={920} height={480} style={{position: 'absolute', left: 80, top: 570}}>{Array.from({length: 200}).map((_, i) => <circle key={i} cx={23 + (i % 20) * 46} cy={23 + Math.floor(i / 20) * 46} r={15} fill={i < home ? '#6CC58B' : priv ? SPARK : '#7a6a5d'} opacity={i < n ? 1 : 0.08} />)}</svg>
      <div style={{position: 'absolute', left: 80, top: 1060}}><Row c="#6CC58B" n="oko 50" t="vratilo se kući" on={155} /><Row c={SPARK} n="oko 160" t="u privremenim domovima" on={232} /></div>
      <div style={{position: 'absolute', left: 80, top: 1260, fontFamily: S, fontSize: 30, color: '#b39f8d'}}>Izvor: N1, podaci sa punkta. Brojevi su približni.</div>
    </AbsoluteFill>
  );
};
const Share: React.FC = () => {
  const f = useCurrentFrame(); const p = spring({frame: f - 58, fps: FPS, config: {damping: 14}});
  return <><Clip src="ceka" from={90} dim={0.2} /><Head a="Pošalji nekome" b="ko ima mesta" />
    <div style={{position: 'absolute', left: 190, top: 1130, width: 700, height: 150, borderRadius: 75, background: SPARK, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, fontFamily: D, fontWeight: 800, fontSize: 66, color: DARK, transform: `scale(${p * (1 + 0.02 * Math.sin(f / 5))})`}}>Podeli<svg width={74} height={74} viewBox="0 0 24 24"><path d="M14 4l8 7.5L14 19v-4.6C8.500 14.300 4.800 16 2 20 2.800 13.500 7 9 14 8.400z" fill={DARK} /></svg></div></>;
};
const Follow: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 12, 100, 112], [-1000, 0, 0, -1000], {...cl, easing: out}); const on = f > 46, like = f > 66;
  return <div style={{position: 'absolute', left: 60, top: 1130, transform: `translateX(${x}px)`, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(21,16,13,.92)', padding: '18px 26px', borderRadius: 24}}>
    <Img src={staticFile('logo.png')} style={{width: 92, height: 92, borderRadius: 46}} />
    <div style={{fontFamily: D, fontWeight: 800, fontSize: 44, color: '#fff'}}>ŠPIJUNKA</div>
    <div style={{fontFamily: S, fontWeight: 700, fontSize: 36, padding: '16px 28px', borderRadius: 40, background: on ? '#4a423c' : '#fff', color: on ? '#fff' : '#111', transform: `scale(${interpolate(f, [42, 46, 52], [1, 0.88, 1], cl)})`}}>{on ? 'Pratiš ✓' : 'Zaprati'}</div>
    <svg width={74} height={70} viewBox="-44 -40 88 80" style={{transform: `scale(${interpolate(f, [62, 68, 76], [1, 1.35, 1], cl)})`}}><path d="M0 34 C-46 2 -36 -34 -14 -32 C-4 -31 0 -22 0 -18 C0 -22 4 -31 14 -32 C36 -34 46 2 0 34 Z" fill={like ? '#FF3B5C' : 'none'} stroke={like ? '#FF3B5C' : '#fff'} strokeWidth={6} /></svg>
  </div>;
};

// titl: delovi do 4 reči, prekid na interpunkciji
const chunks: W[][] = []; (words as W[]).forEach((w) => { const c = chunks[chunks.length - 1]; const l = c?.[c.length - 1]; if (!c || c.length >= 4 || /[.,?!]$/.test(l!.w) || l!.li !== w.li) chunks.push([w]); else c.push(w); });
const Subs: React.FC = () => {
  const t = useCurrentFrame() / FPS; const i = chunks.findIndex((c, k) => t >= c[0].st - 0.05 && (k === chunks.length - 1 || t < chunks[k + 1][0].st - 0.05));
  if (i < 0) return null; const c = chunks[i]; if (t > c[c.length - 1].en + 0.5) return null;
  return <div style={{position: 'absolute', left: 60, width: 900, top: 1380, textAlign: 'center', fontFamily: D, fontWeight: 800, fontSize: 70, lineHeight: 1.18, textShadow: sh}}>{c.map((w, k) => <span key={k} style={{color: t >= w.st - 0.04 && t < w.en + 0.06 ? SPARK : '#fff'}}>{w.w}{' '}</span>)}</div>;
};

const B: {s: number; e: number; el: React.ReactNode}[] = [
  {s: 0, e: 4.95, el: <><Clip src="hook" from={60} sparks /><Head a="Živa" b="u ruševinama" d={-10} size={126} /></>},
  {s: 4.95, e: 10.1, el: <><Clip src="pozar" /><Head a="„Prva iskra”" b="Barič, 12. decembar" size={84} /></>},
  {s: 10.1, e: 14.05, el: <><Clip src="vatrogasac" sparks /><Head a="Izneo ju je" b="u naručju" d={60} /></>},
  {s: 14.05, e: 19.0, el: <><Clip src="cinija" /><Head a="Studenti veterine" b="danima na terenu" size={88} /></>},
  {s: 19.0, e: 23.1, el: <Name />},
  {s: 23.1, e: 34.55, el: <Count />},
  {s: 34.55, e: 38.0, el: <><Clip src="stenci" /><Head a="Brigu preuzeo" b="Animal Rescue Srbija" size={84} /></>},
  {s: 38.0, e: 42.3, el: <><Clip src="ceka" /><Head a="Traži" b="privremeni dom" /></>},
  {s: 42.3, e: 47.0, el: <Share />},
  {s: 47.0, e: DUR, el: <><Clip src="srecan" rate={0.8} sparks /><Head a="Jedna" b="dobra kuća" d={80} size={130} /></>},
];
const X = 7;
const Fade: React.FC<{first: boolean; children: React.ReactNode}> = ({first, children}) => <AbsoluteFill style={{opacity: first ? 1 : interpolate(useCurrentFrame(), [0, X], [0, 1], cl)}}>{children}</AbsoluteFill>;
export const Iskra: React.FC = () => (
  <AbsoluteFill style={{background: DARK}}>
    {B.map((x, i) => { const a = Math.round(x.s * FPS); return <Sequence key={i} from={a} durationInFrames={Math.round(x.e * FPS) - a + (i === B.length - 1 ? 0 : X)}><Fade first={i === 0}>{x.el}</Fade></Sequence>; })}
    <Sequence from={Math.round(14.5 * FPS)} durationInFrames={114}><Follow /></Sequence>
    <Subs />
    <div style={{position: 'absolute', left: 50, top: 140, display: 'flex', alignItems: 'center', gap: 14, fontFamily: D, fontWeight: 800, fontSize: 32, color: '#fff', textShadow: sh}}><Img src={staticFile('logo.png')} style={{width: 56, height: 56, borderRadius: 28}} />ŠPIJUNKA</div>
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);
