import React, {createContext, useContext} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, F, num} from './theme';
import sents from './sents.json';

export const FPS = 30;
type Sent = {i: number; text: string; s: number; e: number};
export const S = sents as Sent[];

// Kontekst kadra: početak kadra u sekundama i "lead" (preklapanje sa prethodnim kadrom u frejmovima)
export const BeatCtx = createContext({startSec: 0, lead: 0, dur: 0});
// T(k): lokalni frejm početka rečenice k; T(k, 'e'): kraja; dodatno pomeranje u sekundama
export const useT = () => {
  const {startSec, lead} = useContext(BeatCtx);
  return (k: number, which: 's' | 'e' = 's', plus = 0) =>
    Math.round((S[k][which] + plus - startSec) * FPS) + lead;
};

export const ease = (f: number, a: number, d = 16) =>
  interpolate(f, [a, a + d], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

// Ulaz odozdo sa blagim zamahom; dok traje kadar element nastavlja polako da plovi
export const Pop: React.FC<{at: number; dy?: number; dx?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, dy = 40, dx = 0, children, style}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 18);
  const drift = Math.max(0, f - at) * 0.04;
  return (
    <div style={{opacity: p, transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy - drift}px)`, ...style}}>
      {children}
    </div>
  );
};

export const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.volt}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18, fontFamily: F.sans, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: C.white, textTransform: 'uppercase'}}>
    <div style={{width: 46, height: 10, background: color}} />
    {children}
  </div>
);

export const Line: React.FC<{children: React.ReactNode; size?: number; color?: string; weight?: number; style?: React.CSSProperties}> = ({children, size = 68, color = C.white, weight = 800, style}) => (
  <div style={{fontFamily: F.disp, fontWeight: weight, fontSize: size, lineHeight: 1.08, color, letterSpacing: -1, textShadow: '0 4px 30px rgba(0,0,0,.45)', ...style}}>{children}</div>
);

export const Card: React.FC<{children: React.ReactNode; w?: number; accent?: string; style?: React.CSSProperties; dark?: boolean}> = ({children, w, accent, style, dark}) => (
  <div style={{width: w, background: dark ? 'rgba(18,20,23,.86)' : C.paper, color: dark ? C.white : C.ink, borderRadius: 6, padding: '34px 42px', boxShadow: '0 30px 80px rgba(0,0,0,.45)', borderTop: accent ? `12px solid ${accent}` : undefined, fontFamily: F.sans, ...style}}>
    {children}
  </div>
);

export const Chip: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number}> = ({children, bg = C.volt, color = C.ink, size = 40}) => (
  <span style={{display: 'inline-block', background: bg, color, fontFamily: F.sans, fontWeight: 800, fontSize: size, padding: `${size * 0.22}px ${size * 0.5}px`, borderRadius: 4}}>{children}</span>
);

// Broj koji se odbrojava od..do; dec = broj decimala
export const Count: React.FC<{from?: number; to: number; at: number; d?: number; dec?: number; pre?: string; suf?: string; style?: React.CSSProperties}> = ({from = 0, to, at, d = 40, dec = 0, pre = '', suf = '', style}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [at, at + d], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const shown = dec ? v : Math.round(v / (to >= 1000 ? 50 : 1)) * (to >= 1000 ? 50 : 1);
  return <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>{pre}{num(f >= at + d ? to : shown, dec)}{suf}</span>;
};

// Polje grafike: pozicionira sadržaj levo, desno ili u centru, sa sigurnim marginama
export const Zone: React.FC<{side?: 'left' | 'center' | 'right'; top?: number; children: React.ReactNode; w?: number}> = ({side = 'left', top, children, w}) => {
  const base: React.CSSProperties = {position: 'absolute', top: top ?? 0, bottom: top === undefined ? 0 : undefined, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26};
  if (side === 'left') return <div style={{...base, left: 140, width: w ?? 1100}}>{children}</div>;
  if (side === 'right') return <div style={{...base, right: 140, width: w ?? 900, alignItems: 'flex-end'}}>{children}</div>;
  return <div style={{...base, left: 0, right: 0, alignItems: 'center', textAlign: 'center'}}>{children}</div>;
};
