// 13_coins solids: the showroom walls / ceiling, the glass desk, the three display cars.
type Box = [number, number, number, number, number, number, string];
const Z = -450, DX = 0.6;
const ROOM: Box[] = [[-6.1, 6.1, 0, 3.6, Z - 3.75, Z - 3.6, 'back wall'], [-6.15, -6.0, 0, 3.6, Z - 3.7, Z + 8.1, 'wall L'], [6.0, 6.15, 0, 3.6, Z - 3.7, Z + 8.1, 'wall R'],
  [-6.1, 6.1, 3.6, 3.7, Z - 3.7, Z + 8.1, 'ceiling'], [DX - 0.76, DX + 0.76, 0, 0.54, Z - 0.39, Z + 0.39, 'glass desk'],
  [-6.0, -1.4, 0, 1.75, Z - 3.0, Z - 0.1, 'red car'], [2.1, 6.0, 0, 1.75, Z - 3.0, Z + 0.1, 'cream car']];
export const SOLIDS: Box[] = ROOM;
export const LOGIC_SOLIDS: Box[] = ROOM.filter((b) => b[2] < 1 && !b[6].includes('car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
