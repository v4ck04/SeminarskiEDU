// 12_chair set: Main Street (downtown block + grocery), Gus's hand-painted sign + barber pole, the Royal Salon's gilt sign across the
// street (+ the HALF PRICE banner), the sidewalk line of kitchen chairs, the checkers table, and the two interiors (kits/barber).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {SignBoard, signFace} from '../../engine/kits/sign/props';
import {GusShopSet, RoyalSet, Cape, Scissors, Comb, Clippings, KitchenChair, CheckersTable, BarberPole, PriceBanner} from '../../engine/kits/barber/props';
import {SHOT_REAL as R} from './timeline';
import {type Stage, GUS_SIGN, POLE, ROYAL_SIGN} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '12_chair/soundtrack.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: R.grew + 0.1}];
export const HUD: React.FC<{t: number; width: number; height: number}> = () => null;
export const useSetData = () => useMats();
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod, cam}) => { const t = f / 30;
  return (<>
    {st.loc === 'street' && <><Town tod={tod} /><Set m={d} f={f} /><StreetClock hours={st.clock} />
      <SignBoard p={GUS_SIGN} w={4.3} h={0.92} mat={signFace("GUS'S", 'ONE CHAIR · NO HURRY', 'leo')} tilt={0.015} />
      <BarberPole p={POLE} t={t} />
      <group position={ROYAL_SIGN} rotation={[0, Math.PI, 0]}><SignBoard p={[0, 0, 0]} w={5.5} h={0.98} mat={signFace('ROYAL SALON', '8 CHAIRS · FAST · CHEAP', 'pro')} /></group>
      <group position={[-17.1, 2.05, 21.62]} rotation={[0, Math.PI, 0]}><BarberPole p={[0, 0, 0]} t={t} /></group>
      <PriceBanner p={[-15.25, 1.75, 21.7]} ry={Math.PI} k={st.half} />
      {st.cars.map((c, i) => <Car key={i} c={c} />)}</>}
    {st.loc === 'gus' && <GusShopSet t={t} evening={st.dusk} />}
    {st.loc === 'royal' && <RoyalSet t={t} />}
    {st.chairs.map((c, i) => <KitchenChair key={i} p={c.p} ry={c.ry} />)}
    {st.checkers && <CheckersTable p={st.checkers.p} t={t} move={st.checkers.move} />}
    {st.capes.map((c, i) => <Cape key={i} p={c.p} cam={cam} k={c.k} striped={c.striped} dir={c.dir} />)}
    {st.snip && <><Scissors p={st.snip.p} snip={st.snip.s} /><Comb p={[st.snip.p[0] - 0.6, st.snip.p[1] - 0.05, st.snip.p[2]]} r={0.3} /></>}
    {st.clips && <Clippings p={st.clips} t={t} />}
  </>); };
export const SetAfter: React.FC<P> = () => null;
