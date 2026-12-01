// 08_house solids: town block + grocery front, the yard (house, porch, podium, fence, trees) and the four room shells.
import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
const Z = -150;
const room = (x: number, w: number, d: number, h: number, n: string): Box[] => [[x - w / 2, x + w / 2, 0, h, Z - d / 2 - 0.1, Z - d / 2 + 0.06, n + ' back'],
  [x - w / 2 - 0.06, x - w / 2 + 0.06, 0, h, Z - d / 2, Z + d / 2, n + ' L'], [x + w / 2 - 0.06, x + w / 2 + 0.06, 0, h, Z - d / 2, Z + d / 2, n + ' R'], [x - w / 2, x + w / 2, h, h + 0.1, Z - d / 2, Z + d / 2, n + ' ceiling']];
const YARD: Box[] = [[-3.6, 3.6, 0, 9, Z - 7, Z + 0.1, 'house'], [-2.7, 2.7, 0, 0.42, Z, Z + 2.2, 'porch'], [-2.9, 2.9, 2.5, 2.8, Z, Z + 2.4, 'porch roof'],
  ...[-2.5, -0.9, 0.9, 2.5].map((x): Box => [x - 0.08, x + 0.08, 0, 2.6, Z + 1.97, Z + 2.13, 'porch post']),
  [-1.55, -0.85, 0, 0.95, Z + 3.2, Z + 3.7, 'podium'], [-10.5, -0.9, 0, 1.0, Z + 7.95, Z + 8.05, 'fence L'], [0.9, 10.5, 0, 1.0, Z + 7.95, Z + 8.05, 'fence R'],
  [-6.4, -6.0, 0, 4, Z + 2.3, Z + 2.7, 'tree'], [7.3, 7.7, 0, 4, Z - 1.2, Z - 0.8, 'tree'], [3.1, 3.3, 0, 1.6, Z + 5.1, Z + 5.3, 'sign']];
const ROOMS: Box[] = [...room(40, 8, 7, 4.4, 'hall'), [37.7, 41.8, 0, 3.6, Z - 2.9, Z - 1.5, 'staircase'],
  ...room(80, 8, 7, 3.6, 'attic'), [76, 77.9, 0, 3.6, Z - 3.5, Z + 3.5, 'attic slope L'], [82.1, 84, 0, 3.6, Z - 3.5, Z + 3.5, 'attic slope R'],
  ...room(120, 7, 6, 3.6, 'bedroom'), [118.65, 120.35, 0, 0.65, Z - 2.65, Z - 0.55, 'bed'],
  ...room(160, 8, 6, 3.2, 'basement'), [158.65, 160.15, 0, 0.76, Z - 1.4, Z - 0.4, 'table'], [156.5, 157.5, 0, 2.9, Z - 2.55, Z - 1.65, 'furnace'], [162.2, 163.0, 0, 1.3, Z - 2.2, Z - 1.4, 'crates']];
const FRONT: Box[] = [[-4.3, 4.3, 0, 4.8, 3.6, 4.3, 'store front']];
export const SOLIDS: Box[] = [...townSolids(), ...FRONT, ...YARD, ...ROOMS];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...FRONT, ...[...YARD, ...ROOMS].filter((b) => b[2] < 1 && b[6] !== 'bed' && !b[6].includes('ceiling'))];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
