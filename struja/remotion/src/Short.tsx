import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Film, FPS} from './Film';
import {S} from './ui';
import {C, F} from './theme';

// Vertikalni Short: naslov gore, kadar iz dugog videa u sredini, titlovi reč po reč ispod.
export type Seg = [number, number]; // sekunde u dugom videu
export const END = 2.5; // završna kartica (s)

export const shortFrames = (segs: Seg[]) =>
  segs.reduce((a, [x, y]) => a + Math.round((y - x) * FPS), 0) + Math.round(END * FPS);

// reči skripte raspoređene po vremenu rečenice (srazmerno broju slova)
const WORDS = S.flatMap((s) => {
  const ws = s.text.split(/\s+/).filter(Boolean);
  const total = ws.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  return ws.map((w) => {
    const st = s.s + ((s.e - s.s) * acc) / total;
    acc += w.length + 1;
    return {w, st, en: s.s + ((s.e - s.s) * acc) / total, sent: s.i};
  });
});

const Captions: React.FC<{t: number}> = ({t}) => {
  const i = WORDS.findIndex((w) => w.st <= t && t < w.en + 0.25);
  if (i < 0) return null;
  const cur = WORDS[i];
  // grupe od po 3 reči unutar iste rečenice
  const sentWords = WORDS.filter((w) => w.sent === cur.sent);
  const k = sentWords.indexOf(cur);
  const g = sentWords.slice(Math.floor(k / 3) * 3, Math.floor(k / 3) * 3 + 3);
  return (
    <div style={{position: 'absolute', top: 1330, left: 60, right: 60, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 92, lineHeight: 1.1, letterSpacing: -1, textTransform: 'uppercase'}}>
      {g.map((w, j) => (
        <span key={j} style={{color: w === cur ? C.volt : C.white, textShadow: '0 6px 24px rgba(0,0,0,.8)'}}>{w.w.replace(/[.,:;]$/, '')} </span>
      ))}
    </div>
  );
};

const Clip: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 640, left: 0, width: 1080, height: 608, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.6)'}}>
        <div style={{width: 1920, height: 1080, transform: 'scale(0.5625)', transformOrigin: '0 0'}}>
          <Sequence from={-Math.round(a * FPS)}>
            <Film showSources={false} />
          </Sequence>
        </div>
      </div>
      <Captions t={a + f / FPS} />
    </>
  );
};

export const Short: React.FC<{segs: Seg[]; title: string; title2: string}> = ({segs, title, title2}) => {
  const f = useCurrentFrame();
  let at = 0;
  const parts = segs.map(([a, b], i) => {
    const d = Math.round((b - a) * FPS);
    const el = (
      <Sequence key={i} from={at} durationInFrames={d}>
        <Clip a={a} />
      </Sequence>
    );
    at += d;
    return el;
  });
  const endAt = at;
  const tp = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const e = interpolate(f, [endAt, endAt + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#0E0F11'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(242,194,0,.10) 0%, rgba(0,0,0,0) 60%)'}} />
      {parts}
      <div style={{position: 'absolute', top: 210, left: 70, right: 70, opacity: tp * (1 - e), transform: `translateY(${(1 - tp) * 30}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, fontFamily: F.sans, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: C.white}}>
          <div style={{width: 40, height: 9, background: C.volt}} />ŠPIJUNKA
        </div>
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 86, lineHeight: 1.04, color: C.white, letterSpacing: -2, marginTop: 22}}>{title}</div>
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 86, lineHeight: 1.04, color: C.volt, letterSpacing: -2}}>{title2}</div>
      </div>
      <Sequence from={endAt}>
        <AbsoluteFill style={{opacity: e, background: '#0E0F11', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: F.disp, color: C.white}}>
          <Img src={staticFile('logo.png')} style={{width: 220, height: 220, borderRadius: 110}} />
          <div style={{fontWeight: 900, fontSize: 84, marginTop: 50, letterSpacing: -1}}>Ceo video</div>
          <div style={{fontWeight: 900, fontSize: 84, color: C.volt, letterSpacing: -1}}>na kanalu ŠPIJUNKA</div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
