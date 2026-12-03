// 10_sign light story: warm low morning sun, bright noon, a lamplit store + newsroom, a snowy blue dusk at Christmas.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const STORE_BOARD: [string, string] | undefined = ['MAPLE FALLS', '1936'];
export const CHAR_SHADOWS = true;
type V = [number, number, number];
const MORNING = {sun: '#ffd49a', sunI: 3.2, sunOff: [11, 5, 7] as V, skyFill: '#f4d4a8', groundFill: '#a8886a', hemiI: 0.75, amb: '#ffe0c0', ambI: 0.25, bg: '#f2c898'};
const NOON = {sun: '#fff3e0', sunI: 3.6, sunOff: [6, 11, 7] as V};
const STORE = {sun: '#ffe0b0', sunI: 1.8, sunOff: [3, 9, 10] as V, skyFill: '#e8d0a8', groundFill: '#7a5a40', hemiI: 0.7, amb: '#ffe8c8', ambI: 0.3, points: [{p: [-2.2, 3.0, 1.4] as V, color: '#ffc880', i: 10, dist: 9, shadow: true}]};
const NEWS = {sun: '#ffd8a0', sunI: 1.0, sunOff: [4, 9, 9] as V, skyFill: '#a89880', groundFill: '#4a3a2a', hemiI: 0.5, amb: '#e0c8a8', ambI: 0.25, bg: '#1a120c', points: [{p: [1.9, 1.5, -251.7] as V, color: '#ffb868', i: 9, dist: 8, shadow: true}, {p: [-1.8, 3.0, -251.5] as V, color: '#ffe0b0', i: 6, dist: 8}]};
const DUSK = {sun: '#9ab0ff', sunI: 1.0, sunOff: [-7, 8, 8] as V, skyFill: '#4a5a9a', groundFill: '#b8c0d8', hemiI: 0.7, amb: '#6a7ab0', ambI: 0.35, bg: '#2a3460',
  points: [{p: [-7.0, 2.2, 5.6] as V, color: '#ffb868', i: 8, dist: 8, shadow: true}, {p: [0, 2.2, 5.6] as V, color: '#ffc070', i: 8, dist: 8}, {p: [6.8, 2.2, 5.6] as V, color: '#ffb868', i: 6, dist: 8}]};
export const LIGHT_AT = (_t: number, st?: {loc?: string; dusk?: boolean; morning?: boolean}) => {
  if (st?.loc === 'store') return STORE;
  if (st?.loc === 'news') return NEWS;
  if (st?.dusk) return DUSK;
  if (st?.morning) return MORNING;
  return NOON;
};
