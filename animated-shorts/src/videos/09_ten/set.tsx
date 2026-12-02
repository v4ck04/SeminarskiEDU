// 09_ten set: Dustville (downtown block + desert sand street, shops re-signed) and the kits/ten interiors + farm.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {UnitSign} from '../../engine/kits/piggly/props';
import {SandStreet, shopSignMat, Tumbleweed, Pump} from '../../engine/kits/desert/props';
import {LobbySet, ButcherSet, FarmSet, FeedSet, TailorSet, Bill} from '../../engine/kits/ten/props';
import {SHOT_REAL as R} from './timeline';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '09_ten/soundtrack.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: R.feed + 0.1}];
export const HUD: React.FC<{t: number; width: number; height: number}> | null = null;
export const useSetData = () => useMats();
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => { const t = f / 30;
  return (<>
    {st.loc === 'town' && <><Town tod={tod} /><Set m={d} f={f} /><StreetClock hours={st.night ? 22 : 12} /><SandStreet />
      <UnitSign sign="HOTEL LEE" mat={shopSignMat('HOTEL', 'DUSTVILLE', '#5a2a22', '#f6e7b4')} dz={0.1} />
      <UnitSign sign="DRUG" mat={shopSignMat('BUTCHER', 'FINE MEATS', '#8a2a2a', '#fbf3e0')} dz={0.1} />
      <UnitSign sign="HARDWARE" mat={shopSignMat('FEED & SEED', 'GRAIN · OATS', '#3f6a4a', '#f6e7b4')} dz={0.1} />
      <UnitSign sign="BAKERY" mat={shopSignMat("MABEL'S", 'TAILORING', '#8a3a5a', '#fbf3e0')} dz={0.1} />
      <Pump p={[33.0, 0, 7.6]} dust={0} />
      {st.weed >= 0 && <Tumbleweed p={[26, 0, 11.4]} t={st.weed} />}
      {st.cars.map((c, i) => <Car key={i} c={c} />)}</>}
    {st.loc === 'lobby' && <LobbySet paid={st.paid} t={t} />}
    {st.loc === 'butcher' && <ButcherSet t={t} />}
    {st.loc === 'farm' && <FarmSet t={t} />}
    {st.loc === 'feed' && <FeedSet />}
    {st.loc === 'tailor' && <TailorSet t={t} />}
    {st.bill && <Bill p={st.bill.p} r={st.bill.r} s={st.bill.s} />}
  </>); };
export const SetAfter: React.FC<P> = () => null;
