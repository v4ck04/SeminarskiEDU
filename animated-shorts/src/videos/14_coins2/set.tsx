// 13_coins PART 2 set: the showroom + the owner's office (kits/dealer), the story props, the title cards and the sepia recap tint (HUD).
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats} from '../../engine/kits/grocery/store';
import {DealerSet, Bucket, CoinPour, CoinHeap, FloorCoins, CoinStacks, Cup, Badge, BoxOfThings, Jar, Tray, Broom, Rag, Photo} from '../../engine/kits/dealer/props';
import {SHOT_REAL as R, END_REAL} from './timeline';
import {type Stage, HEAP, FLOOR_C} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '14_coins2/soundtrack.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: R.floor + 0.2}];
const TITLES: [number, number, string, string][] = [
  [1.47, R.now + 1.2, 'PART 2', '🪣 What happened to HIM?'],
  [R.sure, R.smiled, 'He expected to be FIRED.', ''],
  [R.bucket, R.notfired + 0.4, 'THE SAME BUCKET', '😳'],
  [R.windows, R.boss, 'From manager… to intern.', ''],
  [R.mother + 0.4, R.laughed, 'Then SHE walked in…', '🫙'],
  [R.count, R.why, 'He finally understood.', '🙏'],
  [R.part3 - 0.3, END_REAL + 1, 'PART 3: Who was the old man REALLY?', '👀']];
export const HUD: React.FC<{t: number; width: number; height: number}> = ({t, width}) => {
  const s = width / 1080, recap = t < 1.47;
  const c = TITLES.find(([a, b]) => t >= a && t < b);
  let title: React.ReactNode = null;
  if (c) { const [a, b, txt, sub] = c, k = Math.min(1, (t - a) / 0.18), out = Math.min(1, (b - t) / 0.15), long = txt.length > 20;
    const big = txt === 'PART 2';
    title = <div style={{position: 'absolute', top: 170 * s, left: 60 * s, right: 60 * s, textAlign: 'center', transform: `scale(${0.7 + 0.3 * k + Math.sin(k * Math.PI) * 0.08})`, opacity: out,
      fontFamily: 'Impact, "Arial Black", sans-serif', fontWeight: 900, fontSize: (big ? 150 : long ? 70 : 96) * s, lineHeight: 1.08, color: '#fff7e0', letterSpacing: 1 * s,
      WebkitTextStroke: `${(long ? 3 : 4) * s}px #241726`, textShadow: `0 ${6 * s}px 0 #241726`}}>{txt}{sub && !big ? <span style={{WebkitTextStroke: '0px'}}> {sub}</span> : null}
      {big && <div style={{fontSize: 70 * s, marginTop: 10 * s}}>{sub}</div>}</div>; }
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    {recap && <><div style={{position: 'absolute', inset: 0, background: 'rgba(150,100,40,.28)', mixBlendMode: 'multiply'}} />
      <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${220 * s}px rgba(40,20,0,.55)`}} />
      <div style={{position: 'absolute', top: 120 * s, left: 70 * s, fontFamily: 'Impact, "Arial Black", sans-serif', fontSize: 54 * s, color: '#fff7e0', WebkitTextStroke: `${2 * s}px #241726`}}>◀◀ PART 1</div></>}
    {title}
  </AbsoluteFill>; };
export const useSetData = () => useMats();
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st, cam, f}) => {
  const t = f / 30, lip: [number, number, number] = st.bucket ? [st.bucket.p[0] + 0.2, st.bucket.p[1] + 0.12, st.bucket.p[2]] : [0, 0, 0];
  return (<>
    <DealerSet hours={st.hours} door={st.door} sky={st.sky} office drawer={st.drawer} />
    {st.bucket && <Bucket p={st.bucket.p} tilt={st.bucket.tilt} full={st.bucket.full} />}
    {st.pour > 0 && <CoinPour lip={lip} at={HEAP} u={st.pour} roll={[FLOOR_C[0], 0, FLOOR_C[2] - 0.2]} />}
    {st.heap > 0 && <CoinHeap at={HEAP} k={st.heap} />}
    {st.floorCoins > 0 && <FloorCoins c={FLOOR_C} k={st.floorCoins} />}
    {st.stacks > 0 && <CoinStacks c={[FLOOR_C[0] + 0.12, 0, FLOOR_C[2] - 0.12]} k={st.stacks} />}
    {st.cup && <Cup p={st.cup.p} drop={st.cup.drop} />}
    {st.box && <BoxOfThings p={st.box} />}
    {st.jar && <Jar p={st.jar} />}
    {st.tray && <Tray p={st.tray} />}
    {st.broom && <Broom p={st.broom.p} sw={st.broom.sw} />}
    {st.rag && <Rag p={st.rag} t={t} ry={Math.PI / 2} />}
    {st.photo && <Photo p={st.photo.p} cam={cam} s={st.photo.s} />}
    {st.badges.map((b, i) => <Badge key={i} p={b.p} cam={cam} intern={b.intern} s={b.s} />)}
  </>); };
export const SetAfter: React.FC<P> = () => null;
