// 06_pie set: the downtown block (Millbrook) + the grocery shop as Rosa's bakery (front + interior) + the far-side bank.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats, Set} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {UnitSign, signMat, ServiceCounter} from '../../engine/kits/piggly/props';
import {FrontSign, shopSignMat} from '../../engine/kits/desert/props';
import {Pie, PieTray, Slate, CoinTin, Jar, Coin, Eggs, Flour, Firewood, Chains, Cigar, HeldHat, ChalkWall} from '../../engine/kits/pie/props';
import {T} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {type Stage, STAND, SLATE, TIN_IN, BANK_DOOR} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '06_pie/soundtrack.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: SHOT_REAL.friday + 0.1}];
const G0 = T('monday', 'Chains'), G1 = SHOT_REAL.tin, Y0 = SHOT_REAL.later, Y1 = T('later', 'the');
/** the crash: a grey wash from "Chains" to the end of the question; "ONE YEAR LATER" card */
export const HUD: React.FC<{t: number; width: number; height: number}> = ({t, width}) => {
  const g = t >= G0 && t < G1 ? Math.min(1, (t - G0) / 0.3) * Math.min(1, (G1 - t) / 0.25) : 0;
  const y = t >= Y0 && t < Y1 + 0.2 ? Math.min(1, (t - Y0) / 0.12) * Math.min(1, (Y1 + 0.2 - t) / 0.2) : 0;
  if (!g && !y) return null;
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    {g > 0 && <AbsoluteFill style={{background: `rgba(70,74,86,${0.32 * g})`, mixBlendMode: 'multiply'}} />}
    {y > 0 && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: width * 0.28}}>
      <div style={{opacity: y, transform: `scale(${0.9 + 0.1 * y}) rotate(-3deg)`, background: '#fbf3e0', border: `${width * 0.008}px solid #241726`, padding: `${width * 0.02}px ${width * 0.05}px`,
        fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: width * 0.075, color: '#241726', textAlign: 'center', lineHeight: 1.05, boxShadow: `${width * 0.012}px ${width * 0.012}px 0 #241726`}}>
        ONE YEAR LATER<div style={{fontSize: width * 0.05, color: '#b2391f'}}>1932</div></div></AbsoluteFill>}
  </AbsoluteFill>;
};
export const useSetData = () => useMats();
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => (<>
  <Town tod={tod} /><Set m={d} f={f} /><StreetClock hours={st.clock} />
  <FrontSign mat={shopSignMat("ROSA'S", 'PIES · BREAD · CAKES', '#8a3a5a', '#fbf3e0')} />
  <UnitSign sign="TOYS" mat={signMat('MILLBROOK BANK', '#3a4a5a', '#f2e3c0', 'SAVINGS · LOANS · EST. 1889')} />
  <UnitSign sign="BAKERY" mat={signMat('MILLBROOK DAIRY', '#2f6f73', '#fbf3e0')} />
  {st.closed && <><UnitSign sign="HATS" mat={signMat('CLOSED', '#5a5866', '#f2e3c0')} dz={0.1} /><UnitSign sign="DRUG" mat={signMat('FOR RENT', '#5a5866', '#f2e3c0')} dz={0.1} /></>}
  <Chains p={BANK_DOOR} k={st.chains} paper={st.paper} />
  {st.cigar >= 0 && <Cigar from={[14.25, 0.66, 20.7]} to={[14.45, 0.02, 20.35]} t={st.cigar} />}
  {/* outside the bakery */}
  {st.sign > 0 && <Slate c={{p: SLATE, ry: 0.22, lines: [['PIE TODAY', 1.1], ['PAY', 1, '#f2b234'], ['TOMORROW', 1, '#f2b234']], k: st.sign}} />}
  {st.stand && <><ServiceCounter c={{p: STAND, len: 1.25}} /><PieTray p={[STAND[0] - 0.12, 0.72, STAND[2]]} n={4} />
    {st.tally && <Slate c={{p: [STAND[0] + 0.45, 0.72, STAND[2] + 0.05], s: 0.48, legs: false, lines: st.tally, ry: -0.15}} />}</>}
  {/* inside: the counter, the chalk wall, the tin */}
  <ServiceCounter c={{p: [0, 0, -0.7], len: 4.4}} />
  <PieTray p={[-1.3, 0.72, -0.72]} n={6} />
  <ChalkWall p={[0, 1.85, -2.08]} w={2.9} h={1.2} n={st.wall} />
  <CoinTin p={TIN_IN} n={st.tin} />
  {st.card && <Slate c={{p: [-1.95, 0.72, -0.62], s: 0.42, legs: false, lines: st.card, ry: 0.2}} />}
  <Eggs p={[-0.75, 0.72, -0.55]} k={st.eggs} /><Flour p={[0.05, 0.72, -0.6]} k={st.flour} /><Firewood p={[1.65, 0.72, -0.62]} k={st.wood} />
  {st.jar && <Jar p={st.jar.p} fill={st.jar.fill} tilt={st.jar.tilt} />}
  {st.coin && <Coin p={st.coin} rx={1.2} s={1.4} />}
  {st.hat && <HeldHat p={st.hat} />}
  {st.pies.map((c, i) => <Pie key={i} c={c} />)}
</>);
export const SetAfter: React.FC<P> = () => null;
