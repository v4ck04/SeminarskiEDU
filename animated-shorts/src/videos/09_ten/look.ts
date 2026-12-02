// 09_ten light story: dusty noon in town and on the farm, warm lamplit interiors, a blue night at the end.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const STORE_BOARD: [string, string] | undefined = ['DUSTVILLE', '1933'];
export const CHAR_SHADOWS = true;
type V = [number, number, number];
const DUST = {sun: '#ffe2b0', sunI: 3.4, sunOff: [9, 10, 6] as V, skyFill: '#e8c890', groundFill: '#b08a5a', hemiI: 0.85, amb: '#ffe8c8', ambI: 0.25, bg: '#e8c890'};
const IN = {sun: '#ffd8a0', sunI: 1.6, sunOff: [5, 9, 9] as V, skyFill: '#d8b890', groundFill: '#6a4a30', hemiI: 0.6, amb: '#ffe0b8', ambI: 0.3, bg: '#2a1a12'};
const NIGHT = {sun: '#8a9cff', sunI: 0.7, sunOff: [-6, 10, 6] as V, skyFill: '#33427a', groundFill: '#141420', hemiI: 0.45, amb: '#3a4a80', ambI: 0.35, bg: '#0a1024'};
const lamp = (p: V, i = 10, c = '#ffc070') => ({p, color: c, i, dist: 9, shadow: true});
/** where the stage is: LIGHT_AT gets the stage (loc) from the renderer */
export const LIGHT_AT = (t: number, st?: {loc?: string; night?: boolean}) => {
  const loc = st?.loc ?? 'lobby';
  if (t >= R.night) return loc === 'town' ? {...NIGHT, bg: '#0a1024'} : {...IN, sunI: 0.5, sun: '#8a9cff', amb: '#5a5a90', points: [lamp([40.6, 3.0, -200.4], 14)]};
  if (loc === 'town' || loc === 'farm') return DUST;
  const P: Record<string, V> = {lobby: [40.6, 3.2, -200.4], hall: [80, 2.8, -201], butcher: [120, 2.9, -200.6], feed: [161, 2.9, -200.6], tailor: [199.6, 2.9, -200.8]};
  return {...IN, points: [lamp(P[loc] ?? P.lobby, 12)]};
};
