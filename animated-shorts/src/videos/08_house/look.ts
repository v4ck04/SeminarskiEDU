// 08_house light story: grey day at the house, sunny town, moonlit nights with a candle, golden hour at the end.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const STORE_BOARD: [string, string] | undefined = ['PINECREST', '1934'];
/** real shadows from the cut-out characters (engine/chars/rig) */
export const CHAR_SHADOWS = true;
type P = {p: [number, number, number]; color: string; i: number; dist?: number; shadow?: boolean};
const GREY = {sun: '#e4e6f0', sunI: 2.3, sunOff: [6, 10, 8] as [number, number, number], skyFill: '#9aa2b4', groundFill: '#8a8070', hemiI: 0.85, amb: '#d8dce8', ambI: 0.3, bg: '#9aa2b0'};
const NIGHT = {sun: '#8a9cff', sunI: 0.55, sunOff: [-6, 9, 6] as [number, number, number], skyFill: '#33427a', groundFill: '#141420', hemiI: 0.4, amb: '#3a4a80', ambI: 0.32, bg: '#0a1024'};
const GOLD = {sun: '#ffb468', sunI: 3.3, sunOff: [10, 5, 5] as [number, number, number], skyFill: '#f4c890', groundFill: '#a87a4a', hemiI: 0.8, amb: '#ffd8b0', ambI: 0.28, bg: '#f0b878'};
const INDOOR = {sun: '#ffe8c8', sunI: 2.0, sunOff: [5, 9, 8] as [number, number, number], skyFill: '#c8b8a0', groundFill: '#6a5040', hemiI: 0.7, amb: '#f0e0c8', ambI: 0.3, bg: '#2a1a12'};
const candle = (p: [number, number, number] | null, i = 5): P[] => (p ? [{p: [p[0], p[1] + 0.3, p[2]], color: '#ffb057', i, dist: 7, shadow: true}] : []);
export const LIGHT_AT = (t: number, st?: {candle?: [number, number, number] | null; loc?: string}) => {
  const at = (a: string) => t >= R[a];
  if (at('rent')) return GOLD;
  if (at('fixed') && t < R.end) return {...INDOOR, sun: '#ffc88a', points: [{p: [40.2, 3.3, -150.5], color: '#ffd8a0', i: 6, dist: 8, shadow: true}]};
  if (at('bank')) return {};
  if (at('night1')) {
    if (t < R.night2) return {...NIGHT, ambI: 0.45, points: candle([118.15, 0.6, -152.3], 6)};
    if (t < R.night3) return {...NIGHT, sunI: 1.1, ambI: 0.55, hemiI: 0.7, points: [{p: [159.5, 1.8, -150.2], color: '#7a90e0', i: 14, dist: 10, shadow: true}]};
    return {...NIGHT, sunI: 0.35, points: candle(st?.candle ?? null, 6)};
  }
  if (at('cursed')) return GREY;
  if (at('roof') && t < R.cursed) return {...INDOOR, points: t < R.stairs ? [{p: [80.9, 2.6, -150.6], color: '#fff2c8', i: 8, dist: 7, shadow: true}] : [{p: [40.2, 3.3, -150.5], color: '#ffd8a0', i: 3, dist: 8}]};
  if (at('laugh') && t < R.roof) return {};
  return GREY;
};
