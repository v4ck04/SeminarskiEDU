// 10_sign solids: town block + the grocery shell (Leo's interior) + the newsroom.
import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
const Z = -250;
const STORE: Box[] = [
  [-4.3, -3.95, 0, 3.7, -14, 4.1, 'store wall L'], [3.95, 4.3, 0, 3.7, -14, 4.1, 'store wall R'], [-4.3, 4.3, 0, 3.7, -14.4, -13.95, 'store wall back'],
  [-4.3, -1.25, 0, 4.8, 3.95, 4.3, 'store front L'], [1.25, 4.3, 0, 4.8, 3.95, 4.3, 'store front R'], [-1.25, 1.25, 2.6, 4.8, 3.95, 4.3, 'store front top'],
  [-4.3, 4.3, 3.62, 4.0, -14.4, 4.1, 'store ceiling'], [-1.58, -1.1, 0, 2.3, -11.9, -2.2, 'shelf L'], [1.1, 1.58, 0, 2.3, -11.9, -2.2, 'shelf R'],
  [-3.2, -1.6, 0, 1.02, 1.25, 1.95, 'checkout'], [-1.8, 1.8, 0, 0.74, -1.0, -0.4, 'leo counter'],
];
const NEWS: Box[] = [[-4.5, 4.5, 0, 3.6, Z - 3.6, Z - 3.44, 'news back'], [-4.56, -4.44, 0, 3.6, Z - 3.5, Z + 3.5, 'news L'], [4.44, 4.56, 0, 3.6, Z - 3.5, Z + 3.5, 'news R'], [-4.5, 4.5, 3.6, 3.7, Z - 3.5, Z + 3.5, 'news ceiling'],
  [-2.9, -0.7, 0, 1.6, Z - 2.55, Z - 1.45, 'press'], [1.0, 2.6, 0, 0.78, Z - 2.0, Z - 1.2, 'desk']];
export const SOLIDS: Box[] = [...townSolids(), ...STORE, ...NEWS];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...STORE.filter((b) => b[2] < 1), ...NEWS.filter((b) => b[2] < 1 && !b[6].includes('ceiling'))];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
