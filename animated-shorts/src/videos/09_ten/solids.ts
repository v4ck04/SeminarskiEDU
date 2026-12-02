// 09_ten solids: the town block + grocery front, the five interiors (walls, counters, stairs, props) and the farm.
import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
const Z = -200;
const room = (x: number, w: number, d: number, h: number, n: string): Box[] => [[x - w / 2, x + w / 2, 0, h, Z - d / 2 - 0.1, Z - d / 2 + 0.06, n + ' back'],
  [x - w / 2 - 0.06, x - w / 2 + 0.06, 0, h, Z - d / 2, Z + d / 2, n + ' L'], [x + w / 2 - 0.06, x + w / 2 + 0.06, 0, h, Z - d / 2, Z + d / 2, n + ' R'], [x - w / 2, x + w / 2, h, h + 0.1, Z - d / 2, Z + d / 2, n + ' ceiling']];
const ROOMS: Box[] = [
  ...room(40, 9, 7, 3.9, 'lobby'), [39.0, 42.2, 0, 0.9, Z - 2.0, Z - 1.2, 'desk'], [35.85, 37.0, 0, 3.4, Z - 3.5, Z - 2.0, 'stairs top'], [44.0, 44.45, 0, 0.8, Z - 2.4, Z - 0.8, 'bench'], [43.75, 44.25, 0, 1.6, Z + 0.95, Z + 1.45, 'palm'],
  ...room(120, 7, 6, 3.4, 'butcher'), [118.2, 121.8, 0, 0.75, Z - 1.4, Z - 0.6, 'meat counter'], [122.15, 122.65, 0, 0.8, Z - 2.35, Z - 1.85, 'block'],
  ...room(160, 8, 6, 3.6, 'feed'), [160.2, 162.2, 0, 0.9, Z - 1.8, Z - 1.0, 'feed counter'], [156.8, 158.5, 0, 1.2, Z - 2.6, Z - 1.9, 'sacks'], [158.4, 160.1, 0, 1.2, Z - 2.7, Z - 2.0, 'sacks 2'], [162.5, 163.8, 0, 0.95, Z - 2.7, Z - 0.3, 'barrels'], [156.5, 157.5, 0, 0.8, Z - 0.8, Z - 0.2, 'cart'],
  ...room(200, 7, 6, 3.4, 'tailor'), [198.4, 199.6, 0, 0.9, Z - 1.9, Z - 1.3, 'machine'], [201.55, 202.05, 0, 1.6, Z - 2.25, Z - 1.75, 'mannequin'], [202.75, 203.1, 0, 1.5, Z - 0.8, Z + 0.6, 'fabric'],
  [-7.2, -1.8, 0, 6, Z - 8.5, Z - 3.5, 'barn'], [6.0, 7.0, 0, 5.5, Z - 7.3, Z - 6.7, 'windmill'], [-1.4, 0.0, 0, 1.0, Z - 3.2, Z - 1.9, 'hay'], [4.0, 5.4, 0, 1.0, Z - 4.2, Z - 3.0, 'hay 2'], [-9, 9, 0, 1.0, Z + 3.95, Z + 4.05, 'farm fence'],
];
const PEN: Box[] = [[0.06, 0.16, 0, 0.9, Z - 2.3, Z + 0.3, 'pen W'], [3.04, 3.14, 0, 0.9, Z - 2.3, Z + 0.3, 'pen E'], [0.1, 3.1, 0, 0.9, Z - 2.33, Z - 2.27, 'pen N'], [0.1, 3.1, 0, 0.9, Z + 0.27, Z + 0.33, 'pen S']];
const FRONT: Box[] = [[-4.3, 4.3, 0, 4.8, 3.6, 4.3, 'store front']];
export const SOLIDS: Box[] = [...townSolids(), ...FRONT, ...ROOMS];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...FRONT, ...ROOMS.filter((b) => b[2] < 1 && !b[6].includes('ceiling')), ...PEN];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
