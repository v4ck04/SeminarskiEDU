// 12_chair light story: a bright late-morning Main Street, Gus's warm lamplit shop, the cold bright Royal Salon, a golden dusk at the end.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const STORE_BOARD: [string, string] | undefined = ['MAIN STREET', '1934'];
export const CHAR_SHADOWS = true;
type V = [number, number, number];
const DAY = {sun: '#fff1d8', sunI: 3.4, sunOff: [7, 10, 8] as V};
const GUS = {sun: '#ffe2b8', sunI: 1.5, sunOff: [5, 9, 9] as V, skyFill: '#f0d8b0', groundFill: '#6a5040', hemiI: 0.75, amb: '#ffe8cc', ambI: 0.3, bg: '#2a1e18',
  points: [{p: [0, 2.4, -350.2] as V, color: '#ffc880', i: 11, dist: 7, shadow: true}, {p: [1.9, 1.8, -348.4] as V, color: '#fff0d8', i: 4, dist: 6}]};
const GUS_EVE = {...GUS, sun: '#ffb070', sunI: 0.9, amb: '#e8b890', ambI: 0.28, points: [{p: [0, 2.4, -350.2] as V, color: '#ffb060', i: 13, dist: 7, shadow: true}, {p: [-1.9, 1.6, -348.2] as V, color: '#ffd8a0', i: 3, dist: 6}]};
const ROYAL = {sun: '#f4f6ff', sunI: 2.2, sunOff: [3, 10, 10] as V, skyFill: '#f0f0f8', groundFill: '#8a7a70', hemiI: 0.85, amb: '#fff4f0', ambI: 0.35, bg: '#1e1418',
  points: [{p: [-2.8, 2.6, -400.4] as V, color: '#fff2dc', i: 7, dist: 8, shadow: true}, {p: [2.8, 2.6, -400.4] as V, color: '#fff2dc', i: 7, dist: 8}]};
const DUSK = {sun: '#ffb080', sunI: 1.4, sunOff: [-9, 4, 6] as V, skyFill: '#c88a8a', groundFill: '#5a4a5a', hemiI: 0.65, amb: '#b08aa0', ambI: 0.32, bg: '#d88a6a',
  points: [{p: [-17.3, 2.3, 5.4] as V, color: '#ffc070', i: 9, dist: 9, shadow: true}, {p: [-11.0, 2.4, 6.2] as V, color: '#ffb868', i: 6, dist: 8}]};
export const LIGHT_AT = (_t: number, st?: {loc?: string; dusk?: boolean}) => {
  if (st?.loc === 'gus') return st.dusk ? GUS_EVE : GUS;
  if (st?.loc === 'royal') return ROYAL;
  if (st?.dusk) return DUSK;
  return DAY;
};
