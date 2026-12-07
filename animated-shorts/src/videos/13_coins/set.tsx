// 13_coins set: the STERLING MOTORS showroom (kits/dealer) + the story props, and the big title cards (HUD, top of frame).
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats} from '../../engine/kits/grocery/store';
import {DealerSet, Bucket, CoinPour, CoinHeap, FloorCoins, CoinStacks, Cup, Briefcase, Folder, Plaque, Badge} from '../../engine/kits/dealer/props';
import {SHOT_REAL as R, END_REAL} from './timeline';
import {type Stage, HEAP, FLOOR_C, ELI} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '13_coins/soundtrack.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: R.coin + 0.1}];
const TITLES: [number, number, string, string][] = [
  [0.1, R.out - 0.1, 'HE PAID FOR A CAR IN COINS', '🪣'],
  [R.hours, R.coin + 0.3, '3 HOURS LATER', '⏰'],
  [R.morning, R.suit, 'THE NEXT MORNING…', '😳'],
  [R.office + 0.4, R.part2, 'NEW MANAGER', '🏆'],
  [R.part2 + 0.5, END_REAL + 1, 'PART 2: WHAT HAPPENED TO THE OLD MANAGER', '👀']];
export const HUD: React.FC<{t: number; width: number; height: number}> = ({t, width}) => {
  const c = TITLES.find(([a, b]) => t >= a && t < b); if (!c) return null;
  const [a, b, txt, emo] = c, k = Math.min(1, (t - a) / 0.18), out = Math.min(1, (b - t) / 0.15), s = width / 1080, long = txt.length > 20;
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: 170 * s, left: 60 * s, right: 60 * s, textAlign: 'center', transform: `scale(${0.7 + 0.3 * k + Math.sin(k * Math.PI) * 0.08})`, opacity: out,
      fontFamily: 'Impact, "Arial Black", sans-serif', fontSize: (long ? 70 : 104) * s, fontWeight: 900, lineHeight: 1.08, color: '#fff7e0', letterSpacing: 1 * s,
      WebkitTextStroke: `${(long ? 3 : 4) * s}px #241726`, textShadow: `0 ${6 * s}px 0 #241726`}}>{txt} <span style={{WebkitTextStroke: '0px'}}>{emo}</span></div>
  </AbsoluteFill>; };
export const useSetData = () => useMats();
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st, cam}) => {
  const lip: [number, number, number] = st.bucket ? [st.bucket.p[0] + 0.2, st.bucket.p[1] + 0.12, st.bucket.p[2]] : [0, 0, 0];
  return (<>
    <DealerSet hours={st.hours} door={st.door} sky={st.sky} />
    {st.bucket && <Bucket p={st.bucket.p} tilt={st.bucket.tilt} full={st.bucket.full} />}
    {st.pour > 0 && <CoinPour lip={lip} at={HEAP} u={st.pour} roll={[FLOOR_C[0], 0, FLOOR_C[2] - 0.2]} />}
    {st.heap > 0 && <CoinHeap at={HEAP} k={st.heap} />}
    {st.floorCoins > 0 && <FloorCoins c={FLOOR_C} k={st.floorCoins} />}
    {st.stacks > 0 && <CoinStacks c={[FLOOR_C[0] + 0.12, 0, FLOOR_C[2] - 0.12]} k={st.stacks} />}
    {st.cup && <Cup p={st.cup.p} drop={st.cup.drop} />}
    {st.brief && <Briefcase p={st.brief.p} open={st.brief.open} />}
    {st.folder && <Folder p={st.folder.p} r={st.folder.r} />}
    {st.plaque && <Plaque p={st.plaque.p} s={st.plaque.s} />}
    {st.badge && <Badge p={st.badge} cam={cam} />}
  </>); };
export const SetAfter: React.FC<P> = () => null;
void ELI;
