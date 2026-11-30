// 07_junk solids (kits/junk): building shells, walls, counters, furniture. Rooms have no ceiling (sun light comes in).
type Box = [number, number, number, number, number, number, string];
const S = 200, H = 300, L = 400, B = 500, O = 600;
export const SOLIDS: Box[] = [
  [S - 6, S + 6, 0, 6.4, -5, 0.05, 'bank bldg'], [S - 6.1, S + 6.1, 3.9, 4.4, 0, 0.65, 'bank cornice'], [S + 1.4, S + 2.2, 0, 1.7, 0, 0.24, 'atm'],
  ...[-5.4, -0.4, 4.9].map((x): Box => [S + x - 0.25, S + x + 0.25, 0, 3.8, 0, 0.5, 'column']),
  [S - 18, S + 20, 0, 9, 16.5, 20.5, 'block across'],
  ...[-8.4, 0, 8.4].map((x): Box => [H + x - 3.2, H + x + 3.2, 0, 5, -6, 0.05, 'house']), [H + 1.4, H + 1.8, 0, 1.15, 3.9, 4.5, 'mailbox'],
  [L - 3.7, L + 3.7, 0, 3, -3.1, -3.0, 'living back'], [L - 3.7, L - 3.6, 0, 3, -3.1, 3.1, 'living L'], [L + 3.6, L + 3.7, 0, 3, -3.1, 3.1, 'living R'],
  [L + 0.45, L + 1.35, 0, 0.5, -1.6, -0.8, 'armchair'], [L + 0.45, L + 1.35, 0, 1.15, -1.6, -1.45, 'armchair back'], [L - 3.4, L - 2.4, 0, 1.8, -2.8, -2.4, 'bookshelf'],
  [B - 4.5, B + 4.5, 0, 3.5, -3.5, -3.4, 'bank back'], [B - 4.55, B - 4.45, 0, 3.5, -4, 4], [B + 4.45, B + 4.55, 0, 3.5, -4, 4, 'bank R'],
  [B - 3.45, B + 0.25, 0, 0.8, -1.55, -0.85, 'counter'],
  [O - 4, O + 4, 0, 3.2, -3.1, -3.0, 'office back'], [O - 4.05, O - 3.95, 0, 3.2, -3.5, 3.5, 'office L'], [O + 3.95, O + 4.05, 0, 3.2, -3.5, 3.5, 'office R'],
  [O - 1.05, O + 1.05, 0, 0.78, -1.8, -0.8, 'desk'], [O - 3.2, O - 1.6, 0, 2.2, -2.95, -2.55, 'bookshelf'],
].map((b) => (b.length === 6 ? [...b, 'bank L'] : b) as Box);
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1 && !b[6].startsWith('armchair'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
