// 11_money set: the studio (kits/money) + Sam's places (kits/junk rooms, the hood, the downtown street) + 2D stickers + chapter cards.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats, Set} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {StudioSet} from '../../engine/kits/money/props';
import {LivingSet, OfficeSet, BankHall, HouseSet, Phone, Calendar, CAL_P} from '../../engine/kits/junk/props';
import {Bag} from '../../engine/kits/sign/props';
import {SHOT_REAL as R} from './timeline';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '11_money/voice.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: R.c2a + 3}, {t: R.c6a + 3}];
const CHAPTERS: [string, string, string][] = [['c1a', '1', 'LIFESTYLE CREEP'], ['c2a', '2', 'THE HAPPINESS TREADMILL'], ['c3a', '3', 'KEEPING UP WITH THE JONESES'], ['c4a', '4', 'THE DEBT ESCALATOR'],
  ['c5a', '5', 'THE INVISIBLE LEAKS'], ['c6a', '6', 'THE BRAIN BUGS'], ['c7a', '7', 'HOW TO ESCAPE'], ['e1', '★', 'TEN YEARS LATER']];
import {stage} from './stage';
const F = '"Archivo Black", Impact, sans-serif';
export const HUD: React.FC<{t: number; width: number; height: number}> = ({t, width, height}) => {
  const k = height / 1080, st = stage(t * 30);
  const ch = CHAPTERS.find(([n]) => t >= R[n] - 1.75 && t < R[n] + 0.4);
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    {st.stickers.map((s, i) => { const a = Math.min(1, s.t / 0.18), sc = 0.7 + 0.3 * Math.min(1, s.t / 0.18) + (s.t < 0.3 ? Math.sin(s.t * 20) * 0.04 : 0);
      return <div key={i} style={{position: 'absolute', right: 70 * k, top: (90 + i * 150) * k, opacity: a, transform: `scale(${sc}) rotate(${i % 2 ? 2 : -2}deg)`, transformOrigin: 'right top',
        background: '#fbf3e0', border: `${6 * k}px solid #241726`, borderLeft: `${22 * k}px solid ${s.col ?? '#f2b234'}`, borderRadius: 14 * k, padding: `${14 * k}px ${28 * k}px`, boxShadow: `${8 * k}px ${8 * k}px 0 #241726`, fontFamily: F}}>
        <div style={{fontSize: 46 * k, color: '#241726', lineHeight: 1.05}}>{s.text}</div>{s.sub && <div style={{fontSize: 24 * k, color: '#5a4a5a', marginTop: 4 * k}}>{s.sub}</div>}</div>; })}
    {ch && (() => { const u = t - (R[ch[0]] - 1.75), a = Math.min(1, u / 0.25) * Math.min(1, (R[ch[0]] + 0.4 - t) / 0.3);
      return <AbsoluteFill style={{background: `rgba(16,24,40,${0.92 * a})`, alignItems: 'center', justifyContent: 'center', fontFamily: F}}>
        <div style={{opacity: a, transform: `translateY(${(1 - a) * 30 * k}px)`, textAlign: 'center'}}>
          <div style={{fontSize: 40 * k, color: '#f2b234', letterSpacing: 8 * k}}>{ch[1] === '★' ? 'FINALE' : 'CHAPTER ' + ch[1]}</div>
          <div style={{fontSize: 96 * k, color: '#f4f0e6', marginTop: 10 * k}}>{ch[2]}</div>
          <div style={{height: 10 * k, width: 420 * k * a, background: '#f2b234', margin: `${24 * k}px auto 0`}} /></div></AbsoluteFill>; })()}
  </AbsoluteFill>;
};
export const useSetData = () => useMats();
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => { const t = f / 30;
  return (<>
    {st.loc === 'studio' && <StudioSet chart={st.chart} t={t} />}
    {st.loc === 'living' && <><LivingSet /><Calendar p={CAL_P} day="28" sub="MONTH END" red /></>}
    {st.loc === 'office' && <OfficeSet />}
    {st.loc === 'bank' && <BankHall />}
    {st.loc === 'hood' && <HouseSet />}
    {st.loc === 'street' && <><Town tod={tod} /><Set m={d} f={f} /><StreetClock hours={st.clock} /></>}
    {st.cars.map((c, i) => <Car key={i} c={c} />)}
    {st.phone && <Phone p={st.phone} r={[-0.2, 0, 0]} state={0} s={1.4} />}
    {st.bag && <Bag p={st.bag} />}
  </>); };
export const SetAfter: React.FC<P> = () => null;
