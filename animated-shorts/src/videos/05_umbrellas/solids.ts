// 05_umbrellas solids for the checkers (town + the grocery front shell; the shop interior is not used).
import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
const FRONT: Box[] = [[-4.3, 4.3, 0, 4.8, 3.6, 4.3, 'store front']];
export const SOLIDS: Box[] = [...townSolids(), ...FRONT];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...FRONT];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
