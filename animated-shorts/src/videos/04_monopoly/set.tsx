// 04_monopoly set: the monopoly kit rooms + board/money/papers/box; YearBoard from the flatearth kit.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats} from '../../engine/kits/grocery/store';
import {Room, Table, Board, Money, MoneyRain, Paper, GameBox, Stamp, Dice, ROOMS} from '../../engine/kits/monopoly/props';
import {YearBoard} from '../../engine/kits/flatearth/props';
import {SHOT_REAL} from './timeline';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '04_monopoly/voice.wav', bed: null};
export const POPUPS: {t: number}[] = [{t: SHOT_REAL.later + 0.3}];
export const HUD: React.FC<{t: number; width: number; height: number}> | null = null;
export const useSetData = () => useMats();
const PT = -300.6, BT = 0.555;
type P = {d: ReturnType<typeof useMats>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st}) => {
  const room = st.loc, R = ROOMS[room], office = room === 'office' || room === 'court';
  return (<>
    <Room kind={room} />
    {!office && <Table p={[R[0], 0, PT]} lamp={room === 'parlour'} w={room === 'living' ? 1.3 : 1.5} d={room === 'living' ? 1.0 : 1.1} />}
    {room === 'office' && <Table p={[R[0], 0, PT - 0.7]} w={1.8} d={1.1} />}
    {st.boards.map((b, i) => <Board key={i} p={b.p} style={b.style} draw={b.draw} s={b.s ?? 0.8} k={b.k ?? 1} ry={b.ry ?? 0} />)}
    {st.owns > 0 && <Money p={[R[0], BT + 0.03, PT]} to={room === 'living' ? [R[0] + 0.05, BT + 0.03, PT - 0.5] : [R[0] - 0.5, BT + 0.03, PT - 0.1]} owns={st.owns} n={10} />}
    {st.dice >= 0 && <Dice p={[R[0] + 0.15, BT, PT + 0.2]} t={st.dice} />}
    {st.rain >= 0 && <MoneyRain p={[R[0], 0, PT + 0.3]} t={st.rain} />}
    {st.patent > 0 && room === 'parlour' && <Paper kind="patent" p={[0.35, 1.0, PT - 0.6]} k={st.patent} s={0.9} />}
    {st.patent > 0 && room === 'court' && <Paper kind="patent" p={[39.45, 1.55, PT + 0.45]} k={st.patent} s={0.75} />}
    {st.cheque > 0 && <Paper kind="cheque" p={[0.15, 0.95, PT - 0.45]} k={st.cheque} s={0.75} />}
    {st.box > 0 && office && room !== 'court' && <GameBox p={st.boxUp ? [40, 0.95, PT - 0.1] : [40, BT, PT - 0.6]} k={st.box} up={st.boxUp} s={st.boxUp ? 0.7 : 0.55} />}
    {st.box > 0 && room === 'living' && <GameBox p={[80.55, BT, PT + 0.3]} k={st.box} ry={-0.3} s={0.4} />}
    {st.stamp > 0 && <Stamp p={[40, BT + 0.12, PT - 0.7]} k={st.stamp} />}
    {st.year > 0 && <YearBoard p={[40, 2.0, PT - 0.3]} year={st.year} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
