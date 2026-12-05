// 11_money: a 16:9 long video. Light per place: a warm studio with a glowing screen, daylight rooms, a sunny street.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const STORE_BOARD: [string, string] | undefined = ['MAIN STREET', '2026'];
export const CHAR_SHADOWS = true;
/** 16:9 composition (Root + camera framing) */
export const WIDE = true;
type V = [number, number, number];
const STUDIO = {sun: '#ffe8c8', sunI: 1.6, sunOff: [4, 9, 10] as V, skyFill: '#a8c0e8', groundFill: '#6a5040', hemiI: 0.7, amb: '#f0e8e0', ambI: 0.3, bg: '#1a2436',
  points: [{p: [-3.2, 2.6, -300.5] as V, color: '#ffc880', i: 10, dist: 9, shadow: true}, {p: [0.9, 2.0, -301.4] as V, color: '#9ac0ff', i: 6, dist: 6}]};
const ROOM = {sun: '#ffe8c8', sunI: 2.4, sunOff: [6, 9, 8] as V, hemiI: 0.8, ambI: 0.28};
export const LIGHT_AT = (_t: number, st?: {loc?: string}) => (st?.loc === 'studio' ? STUDIO : st?.loc === 'street' ? {} : ROOM);
