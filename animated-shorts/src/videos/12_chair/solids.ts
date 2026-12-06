// 12_chair solids: the town block + Gus's shop and the Royal Salon interiors (walls, ceilings, chairs).
import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
const G = -350, R = -400;
const GUS: Box[] = [[-2.6, 2.6, 0, 3.2, G - 2.5, G - 2.35, 'gus back wall'], [-2.7, -2.55, 0, 3.2, G - 2.4, G + 10.4, 'gus wall L'], [2.55, 2.7, 0, 3.2, G - 2.4, G + 10.4, 'gus wall R'],
  [-2.6, 2.6, 3.2, 3.3, G - 2.4, G + 10.4, 'gus ceiling'], [-0.25, 0.25, 0, 0.52, G - 0.91, G - 0.29, 'barber chair'], [0.14, 0.32, 0, 1.12, G - 0.85, G - 0.35, 'barber chair back'], [1.8, 2.3, 0, 1.1, G - 1.8, G - 1.4, 'radio table']];
const ROY: Box[] = [[-6.5, 6.5, 0, 3.4, R - 2.8, R - 2.65, 'royal back wall'], [-6.6, -6.45, 0, 3.4, R - 2.7, R + 10.7, 'royal wall L'], [6.45, 6.6, 0, 3.4, R - 2.7, R + 10.7, 'royal wall R'],
  [-6.5, 6.5, 3.4, 3.5, R - 2.7, R + 10.7, 'royal ceiling'], ...Array.from({length: 8}, (_, i) => [-4.9 + i * 1.4 - 0.3, -4.9 + i * 1.4 + 0.3, 0, 1.3, R - 1.3, R - 0.7, 'royal chair ' + i] as Box)];
export const SOLIDS: Box[] = [...townSolids(), ...GUS, ...ROY];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...GUS.filter((b) => b[2] < 1 && !b[6].includes('chair')), ...ROY.filter((b) => b[2] < 1 && !b[6].includes('chair'))];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
