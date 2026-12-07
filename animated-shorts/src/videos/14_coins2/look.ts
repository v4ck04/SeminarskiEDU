// 13_coins part 2 light: showroom day (part 1 recap: night + morning), the owner's warm lamp-lit green office.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const STORE_BOARD: [string, string] | undefined = undefined;
export const CHAR_SHADOWS = true;
type V = [number, number, number];
const Z = -450;
const DAY = {sun: '#fff4e4', sunI: 2.2, sunOff: [-6, 10, 8] as V, skyFill: '#f4ecd8', groundFill: '#8a6a58', hemiI: 0.85, amb: '#fff4e8', ambI: 0.34, bg: '#2a2420',
  points: [{p: [-1.5, 3.0, Z + 0.6] as V, color: '#fff0d8', i: 8, dist: 9, shadow: true}, {p: [3, 3.0, Z + 2.5] as V, color: '#fff4e0', i: 5, dist: 8}]};
const NIGHT = {sun: '#8a9ad8', sunI: 0.5, sunOff: [-6, 8, 6] as V, skyFill: '#b8a890', groundFill: '#3a2e30', hemiI: 0.55, amb: '#e8c8a8', ambI: 0.24, bg: '#141420',
  points: [{p: [-0.4, 2.9, Z + 1.4] as V, color: '#ffc070', i: 12, dist: 7, shadow: true}, {p: [3, 2.9, Z - 1] as V, color: '#ffb868', i: 4, dist: 6}]};
const MORNING = {sun: '#ffd8a0', sunI: 3.0, sunOff: [-10, 5, 3] as V, skyFill: '#ffe8c8', groundFill: '#8a6a50', hemiI: 0.85, amb: '#fff0d8', ambI: 0.34, bg: '#2a2018',
  points: [{p: [-4.8, 1.8, Z + 1.8] as V, color: '#ffd8a0', i: 9, dist: 8, shadow: true}, {p: [2, 3.0, Z + 0.5] as V, color: '#fff0d8', i: 5, dist: 8}]};
const OFFICE = {sun: '#ffe8c8', sunI: 1.2, sunOff: [-4, 9, 8] as V, skyFill: '#f0e0c0', groundFill: '#4a3a2a', hemiI: 0.7, amb: '#ffe8cc', ambI: 0.3, bg: '#1e1a14',
  points: [{p: [1.8, 3.0, Z - 7.6] as V, color: '#ffd8a0', i: 10, dist: 8, shadow: true}, {p: [0.4, 1.4, Z - 8.4] as V, color: '#c8ffd0', i: 1.5, dist: 3}, {p: [0.6, 2.2, Z - 4.4] as V, color: '#fff0d8', i: 4, dist: 6}]};
export const LIGHT_AT = (_t: number, st?: {sky?: string; room?: string}) => st?.room === 'office' ? OFFICE : st?.sky === 'night' ? NIGHT : st?.sky === 'morning' ? MORNING : DAY;
