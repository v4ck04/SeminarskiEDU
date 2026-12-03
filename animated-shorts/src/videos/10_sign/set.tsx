// 10_sign set: Maple Falls (downtown block + grocery), the three shop signs, ladder, coffee, bags, newsroom, winter dressing + banner.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats, Set} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {ServiceCounter} from '../../engine/kits/piggly/props';
import {SignBoard, signFace, Ladder, Coffee, Bag, FrontPage, PressCamera, NewsroomSet, Snow, XmasLights, Wreath} from '../../engine/kits/sign/props';
import {SHOT_REAL as R} from './timeline';
import {type Stage, LEO_SIGN, GRANT_SIGN, HOLLIS_SIGN, BANNER, COUNTER_TOP, NEWS_DESK} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '10_sign/soundtrack.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: R.cars + 0.1}];
/** falling snow (2D) in the Christmas shots */
const SNOW = [[R.hook2, R.town], [R.xmas, 99]];
export const HUD: React.FC<{t: number; width: number; height: number}> = ({t, width, height}) => {
  if (!SNOW.some(([a, b]) => t >= a && t < b)) return null;
  const flakes = Array.from({length: 70}, (_, i) => { const sp = 0.06 + (i % 7) * 0.012, x = ((i * 137.5) % 100 + Math.sin(t * 1.3 + i) * 2), y = ((i * 61.8) % 100 + t * sp * 100) % 100, r = 3 + (i % 4) * 2;
    return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: r * width / 1080, height: r * width / 1080, borderRadius: '50%', background: 'rgba(255,255,255,.85)'}} />; });
  return <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>{flakes}<div style={{position: 'absolute', inset: 0, height}} /></AbsoluteFill>;
};
export const useSetData = () => useMats();
const keyG = new THREE.TorusGeometry(0.04, 0.008, 6, 14), keyM = new THREE.MeshToonMaterial({color: '#d9a84a'});
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => { const t = f / 30;
  return (<>
    {st.loc !== 'news' && <><Town tod={tod} /><Set m={d} f={f} /><StreetClock hours={st.clock} />
      {st.leoSign > 0 && <SignBoard p={LEO_SIGN} w={4.4} h={1.05} mat={signFace('GENRAL STOR', 'CHEEP PRISES', 'leo')} k={st.leoSign} tilt={0.03} />}
      {st.leoSign <= 0 && st.banner <= 0 && <SignBoard p={LEO_SIGN} w={3.2} h={0.8} mat={signFace("LEO'S", 'GROCERIES', 'hollis')} />}
      <SignBoard p={GRANT_SIGN} w={3.9} h={0.98} mat={st.grantPro > 0.5 ? signFace("GRANT'S", 'GENERAL STORE · EST. 1902', 'pro') : signFace("GRANT'S", 'GENERAL STORE', 'grant')} k={st.grantPro > 0 && st.grantPro < 1 ? st.grantPro : 1} />
      <SignBoard p={HOLLIS_SIGN} w={4.4} h={0.98} mat={signFace('HOLLIS', 'GENERAL STORE', 'hollis')} />
      {st.banner > 0 && <SignBoard p={BANNER} w={10.8} h={2.8} mat={signFace("LEO'S", 'BIGER AND BETER', 'banner')} k={st.banner} />}
      {st.ladder && <Ladder p={st.ladder} />}
      {st.cars.map((c, i) => <Car key={i} c={c} />)}
      {st.winter && <><Snow /><XmasLights x0={-9.5} x1={-4.2} t={t} /><XmasLights x0={-4.0} x1={4.0} t={t} /><XmasLights x0={4.2} x1={9.5} t={t} />
        <Wreath p={[-7.35, 2.6, 4.3]} /><Wreath p={[0, 2.75, 4.42]} /><Wreath p={[7.25, 2.6, 4.3]} /></>}
      {st.loc === 'store' && <><ServiceCounter c={{p: [0, 0, -0.7], len: 3.6, cans: 3}} /><Coffee p={COUNTER_TOP} cups={st.cups} t={t} /></>}</>}
    {st.loc === 'news' && <><NewsroomSet t={t} /><PressCamera p={[NEWS_DESK[0] - 1.4, 1.3, NEWS_DESK[2] + 1.6]} ry={2.6} flash={st.flash} /></>}
    {st.page && <FrontPage p={st.page.p} r={st.page.r} s={st.page.s} k={st.page.k} />}
    {st.bags.map((b, i) => <Bag key={i} p={b} />)}
    {st.keys.map((k, i) => <mesh key={i} position={k} geometry={keyG} material={keyM} />)}
  </>); };
export const SetAfter: React.FC<P> = () => null;
