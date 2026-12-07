// 13_coins part 2 solids: the showroom (back wall split around the office window), the glass desk, two display cars, the office.
type Box = [number, number, number, number, number, number, string];
const Z = -450, DX = 0.6, X = 0;
const ROOM: Box[] = [[-6.1, X - 0.9, 0, 3.6, Z - 3.72, Z - 3.59, 'back wall L'], [X + 0.9, 6.1, 0, 3.6, Z - 3.72, Z - 3.59, 'back wall R'], [X - 0.9, X + 0.9, 2.25, 3.6, Z - 3.72, Z - 3.59, 'back wall top'],
  [X - 0.9, X + 0.9, 0, 0.5, Z - 3.72, Z - 3.59, 'back wall sill'],
  [-6.15, -6.0, 0, 3.6, Z - 3.7, Z + 8.1, 'wall L'], [6.0, 6.15, 0, 3.6, Z - 3.7, Z + 8.1, 'wall R'], [-6.1, 6.1, 3.6, 3.7, Z - 3.7, Z + 8.1, 'ceiling'],
  [DX - 0.76, DX + 0.76, 0, 0.54, Z - 0.39, Z + 0.39, 'glass desk'], [-6.0, -1.4, 0, 1.75, Z - 3.0, Z - 0.1, 'red car'], [2.1, 6.0, 0, 1.75, Z - 3.0, Z + 0.1, 'cream car']];
const OFF: Box[] = [[X - 2.7, X + 4.9, 0, 3.6, Z - 10.62, Z - 10.49, 'office back wall'], [X - 2.68, X - 2.54, 0, 3.6, Z - 10.5, Z - 3.7, 'office wall L'], [X + 4.74, X + 4.88, 0, 3.6, Z - 10.5, Z - 3.7, 'office wall R'],
  [X - 2.6, X + 4.8, 3.6, 3.7, Z - 10.5, Z - 3.7, 'office ceiling'], [X + 0.4, X + 2.0, 0, 0.6, Z - 8.78, Z - 8.02, 'office desk'], [X + 3.9, X + 4.5, 0, 1.2, Z - 10.2, Z - 9.6, 'filing cabinet']];
export const SOLIDS: Box[] = [...ROOM, ...OFF];
export const LOGIC_SOLIDS: Box[] = [...ROOM, ...OFF].filter((b) => b[2] < 1 && !b[6].includes('car') && !b[6].includes('sill'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
