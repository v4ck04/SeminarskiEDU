// 06_pie solids for the checkers: the town + the grocery shell (Rosa's bakery) + counters, stand, slates, chalk wall.
import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
const STORE: Box[] = [
  [-4.3, -3.95, 0, 3.7, -14, 4.1, 'store wall L'], [3.95, 4.3, 0, 3.7, -14, 4.1, 'store wall R'], [-4.3, 4.3, 0, 3.7, -14.4, -13.95, 'store wall back'],
  [-4.3, -1.25, 0, 4.8, 3.95, 4.3, 'store front L'], [1.25, 4.3, 0, 4.8, 3.95, 4.3, 'store front R'], [-1.25, 1.25, 2.6, 4.8, 3.95, 4.3, 'store front top'],
  [-4.3, 4.3, 3.62, 4.0, -14.4, 4.1, 'store ceiling'],
  [-1.58, -1.1, 0, 2.3, -11.9, -2.2, 'shelf L'], [1.1, 1.58, 0, 2.3, -11.9, -2.2, 'shelf R'],
];
const PROPS: Box[] = [
  [-2.25, 2.25, 0, 0.72, -1.0, -0.4, 'counter'], [-1.5, 1.5, 1.2, 2.5, -2.15, -2.0, 'chalk wall'],
  [0.8, 2.1, 0, 0.72, 4.85, 5.45, 'pie stand'], [-1.8, -1.1, 0, 1.0, 5.2, 5.7, 'slate'],
];
export const SOLIDS: Box[] = [...townSolids(), ...STORE, ...PROPS];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...STORE.filter((b) => b[2] < 1), ...PROPS.filter((b) => b[2] < 1)];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
