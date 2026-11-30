// 07_junk set: kits/junk only (five places, each drawn only when the stage is there) + dip-to-black / time cards in the HUD.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats} from '../../engine/kits/grocery/store';
import {StreetSet, HouseSet, LivingSet, BankHall, OfficeSet, Bin, Calendar, Check, Envelope, Pen, Phone, MoneyBag, Cash, Paper, PaperPile, Stamp, BINS_P, CAL_P, DESK_P} from '../../engine/kits/junk/props';
import {SHOT_REAL as R} from './timeline';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '07_junk/soundtrack.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: R.bag + 0.1}];
/** transitions: [cut time, half-length s, card text] - dip to black around the cut (cards on the time jumps) */
export const DIPS: [number, number, string?][] = [[R.mailbox, 0.12], [R.trash, 0.1], [R.deposit, 0.12], [R.later, 0.3, 'FOUR DAYS LATER'], [R.bag, 0.14],
  [R.office, 0.3, 'WEEKS LATER'], [R.home, 0.16], [R.letter, 0.3, 'MONTHS LATER'], [R.return, 0.14]];
export const HUD: React.FC<{t: number; width: number; height: number}> = ({t, width}) => {
  let a = 0, card = '', ca = 0;
  for (const [c, h, txt] of DIPS) { const d = Math.abs(t - c); if (d < h) a = Math.max(a, 1 - d / h); if (txt && t >= c - 0.05 && t < c + 0.75) { card = txt; ca = Math.min(1, (t - c + 0.05) / 0.12) * Math.min(1, (c + 0.75 - t) / 0.2); } }
  if (a <= 0 && !card) return null;
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    {a > 0 && <AbsoluteFill style={{background: '#000', opacity: a}} />}
    {card && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: width * 0.3}}>
      <div style={{opacity: ca, transform: `scale(${0.9 + 0.1 * ca}) rotate(-2deg)`, background: '#fff', border: `${width * 0.008}px solid #241726`, padding: `${width * 0.02}px ${width * 0.05}px`,
        fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: width * 0.07, color: '#241726', boxShadow: `${width * 0.012}px ${width * 0.012}px 0 #241726`}}>{card}</div></AbsoluteFill>}
  </AbsoluteFill>;
};
export const useSetData = () => useMats();
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st}) => (<>
  {st.loc === 'street' && <StreetSet />}
  {st.loc === 'house' && <><HouseSet />{BINS_P.map((b, i) => <Bin key={i} p={b} open={st.bins[i]} />)}</>}
  {st.loc === 'living' && <><LivingSet /><Calendar p={CAL_P} day={st.cal.day} sub={st.cal.sub} red={st.cal.red} flip={st.cal.flip} /></>}
  {st.loc === 'bank' && <BankHall vault={st.vault} cash={st.vaultCash} />}
  {st.loc === 'office' && <><OfficeSet /><PaperPile p={[DESK_P[0] - 0.55, 0.575, DESK_P[2]]} n={st.pile} /></>}
  {st.checks.map((c, i) => <Check key={i} p={c.p} r={c.r} s={c.s} kind={c.kind} sign={c.sign} mark={c.mark} />)}
  {st.env && <Envelope p={st.env.p} open={st.env.open} s={st.env.s} />}
  {st.pen && <Pen p={st.pen} />}
  {st.phone && <Phone p={st.phone.p} r={st.phone.r} state={st.phone.state} s={st.phone.s} />}
  {st.bag && <MoneyBag p={st.bag.p} fill={st.bag.fill} />}
  {st.cash && <Cash p={st.cash.p} n={st.cash.n} />}
  {st.papers.map((q, i) => <Paper key={i} p={q.p} kind={q.kind} r={q.r} s={q.s} k={q.k} />)}
  {st.stamp > 0 && <Stamp p={[498.4, 0.82, -0.95]} k={st.stamp} />}
</>);
export const SetAfter: React.FC<P> = () => null;
