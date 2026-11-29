// 05_umbrellas set: the downtown block dressed as Dry Creek (desert kit) + the grocery front as Eli's shop.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats, Set} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {UnitSign} from '../../engine/kits/piggly/props';
import {SandStreet, FrontSign, shopSignMat, Umbrella, UmbrellaHeap, Tumbleweed, Pump, Board, Thermometer, BusBench, PaintBucket, Chair} from '../../engine/kits/desert/props';
import {T} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '05_umbrellas/soundtrack.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: SHOT_REAL.noon + 0.3}];
const S0 = SHOT_REAL.storm, TH = T('storm', 'thunder'), E0 = SHOT_REAL.eleven;
/** the storm: night tint + rain streaks (2D), gone after "eleven minutes" */
export const HUD: React.FC<{t: number; width: number; height: number}> = ({t, width, height}) => {
  if (t < S0 || t >= E0 + 0.6) return null;
  const night = Math.min(1, (t - S0) / 0.4) * (t > E0 ? Math.max(0, 1 - (t - E0) / 0.6) : 1), rain = t > TH ? Math.min(1, (t - TH) / 0.3) * night : 0;
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: `rgba(16,22,58,${0.55 * night})`}} />
    {rain > 0 && <AbsoluteFill style={{opacity: 0.85 * rain, backgroundImage: 'repeating-linear-gradient(100deg, rgba(200,220,255,.0) 0px, rgba(200,220,255,.0) 9px, rgba(210,228,255,.95) 10px, rgba(200,220,255,.0) 12px)',
      backgroundSize: `${width * 0.12}px ${height * 0.08}px`, backgroundPosition: `${(t * 90) % 100}px ${(t * 2400) % (height * 0.08)}px`}} />}
  </AbsoluteFill>;
};
export const useSetData = () => useMats();
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => (<>
  <Town tod={tod} /><Set m={d} f={f} /><StreetClock hours={st.clock} /><SandStreet />
  {st.sign > 0 && <FrontSign mat={shopSignMat("ELI'S UMBRELLAS", 'SUN · RAIN · SHADE', '#2f6f73', '#fbf3e0')} />}
  <UnitSign sign="HATS" mat={shopSignMat('HATCH', 'GENERAL STORE', '#7a3b22', '#f6e7b4')} />
  <UnitSign sign="BAKERY" mat={shopSignMat('SALOON', 'COLD DRINKS', '#5a3a22', '#f6e7b4')} />
  <UnitSign sign="DRUG" mat={shopSignMat('POST OFFICE', 'DRY CREEK', '#2a5f9a', '#fbf3e0')} />
  <Board p={[-21.5, 2.0, 7.3]} kind="town" />
  <Board p={[17.5, 1.9, 7.3]} kind="station" />
  <Board p={[-8.7, 2.25, 7.9]} kind="bus" post={false} />
  <BusBench p={[-9.5, 0, 7.6]} />
  <Thermometer p={[-10.45, 1.45, 7.85]} level={st.thermo} />
  <Pump p={[-3.2, 0, 7.55]} dust={st.dust} />
  {st.weed >= 0 && <Tumbleweed p={[-27, 0, 11.4]} t={st.weed} />}
  {st.week > 0 && <Board p={[-1.9, 1.55, 4.35]} kind={st.week === 1 ? 'week1' : 'week2'} s={0.8} post={false} />}
  {st.chair && <Chair p={[1.75, 0, 5.0]} />}
  {st.bucket && <PaintBucket p={[0.75, 0, 5.75]} />}
  <UmbrellaHeap p={[6.9, 0, 5.9]} n={46} k={st.heap} white={st.heapWhite} />
  {st.sale > 0 && <Board p={[8.6, 1.6, 6.3]} kind="sale" k={st.sale} />}
  {st.umbrellas.map((u, i) => <Umbrella key={i} u={u} />)}
</>);
export const SetAfter: React.FC<P> = () => null;
