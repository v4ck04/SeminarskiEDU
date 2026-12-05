// 11_money solids: the studio + the kits/junk rooms (living, office, bank, hood) + the downtown block.
import {townSolids} from '../../engine/kits/downtown/townData';
import {SOLIDS as JUNK} from '../07_junk/solids';
type Box = [number, number, number, number, number, number, string];
const Z = -300;
const STUDIO: Box[] = [[-7, 7, 0, 4.4, Z - 3.1, Z - 3.0, 'studio back'], [-7.05, -6.95, 0, 4.4, Z - 4.5, Z + 4.5, 'studio L'], [6.95, 7.05, 0, 4.4, Z - 4.5, Z + 4.5, 'studio R'],
  [-0.35, 2.15, 0, 0.8, Z - 1.7, Z - 0.9, 'desk'], [-1.15, 2.95, 0.75, 3.15, Z - 3.0, Z - 2.8, 'screen'], [4.4, 6.0, 0, 2.4, Z - 2.9, Z - 2.5, 'shelf R'], [-6.0, -4.4, 0, 2.4, Z - 2.9, Z - 2.5, 'shelf L']];
const FRONT: Box[] = [[-4.3, 4.3, 0, 4.8, 3.6, 4.3, 'store front']];
export const SOLIDS: Box[] = [...townSolids(), ...FRONT, ...JUNK.filter((b) => b[0] > 100), ...STUDIO];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...FRONT, ...JUNK.filter((b) => b[0] > 100 && b[2] < 1 && !b[6].startsWith('armchair')), ...STUDIO.filter((b) => b[2] < 1)];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
