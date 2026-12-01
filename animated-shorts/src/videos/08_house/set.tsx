// 08_house set: kits/house (yard + rooms) + the downtown block as Pinecrest's Main Street. Only the current place is drawn.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {UnitSign} from '../../engine/kits/piggly/props';
import {YardSet, StairsSet, AtticSet, BedroomSet, BasementSet, Podium, Candle, TinBox, Deed, StreetMap, Hammer, BetBoard, cityHallMat} from '../../engine/kits/house/props';
import {CoinTin} from '../../engine/kits/pie/props';
import {Chair} from '../../engine/kits/desert/props';
import {Cash} from '../../engine/kits/junk/props';
import {SHOT_REAL as R} from './timeline';
import {type Stage, PODIUM, MAP_P, WALTER_YARD} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '08_house/soundtrack.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: R.box + 0.1}];
export const HUD: React.FC<{t: number; width: number; height: number}> | null = null;
export const useSetData = () => useMats();
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => { const t = f / 30;
  return (<>
    {st.loc === 'town' && <><Town tod={tod} /><Set m={d} f={f} /><StreetClock hours={st.clock} />
      {st.cityHall && <UnitSign sign="HOTEL LEE" mat={cityHallMat()} dz={0.1} />}
      {st.bets && <BetBoard p={[-2.1, 0, 5.6]} ry={0.2} />}</>}
    {st.loc === 'yard' && <><YardSet sky={st.sky} sold={st.sold} fixed={st.fixedHouse} lit={st.lit} />
      {st.podium && <Podium p={PODIUM} bang={st.bang} />}
      {st.chair && <Chair p={[WALTER_YARD[0] + 0.9, 0, WALTER_YARD[2] - 0.2]} />}
      {st.coins > 0 && <CoinTin p={[WALTER_YARD[0] + 0.55, 0, WALTER_YARD[2] + 0.5]} n={st.coins} s={1.6} />}</>}
    {st.loc === 'stairs' && <StairsSet fixed={st.stairsFixed} shake={st.shake} />}
    {st.loc === 'attic' && <AtticSet t={t} />}
    {st.loc === 'bedroom' && <BedroomSet t={t} />}
    {st.loc === 'basement' && <BasementSet t={t} rattle={st.rattle} brick={st.brick} />}
    {st.candle && <Candle p={st.candle} t={t} />}
    {st.box && <TinBox p={st.box.p} open={st.box.open} k={st.box.k} />}
    {st.deed && <Deed p={st.deed.p} r={st.deed.r} s={st.deed.s} k={st.deed.k} />}
    {st.map && <StreetMap p={MAP_P} k={st.map.k} stamp={st.map.stamp} />}
    {st.hammer && <Hammer p={st.hammer.p} swing={st.hammer.swing} />}
    {st.dollar && st.dollar.k > 0 && <Cash p={st.dollar.p} n={1} />}
  </>); };
export const SetAfter: React.FC<P> = () => null;
