// 04_monopoly solids (room shells + tables) for the checkers.
type Box = [number, number, number, number, number, number, string];
const room = (x: number, n: string): Box[] => [[x - 4.3, x + 4.3, 0, 3.6, -303.8, -303.5, n + ' back'], [x - 4.2, x - 3.8, 0, 3.6, -304, -295.5, n + ' L'], [x + 3.8, x + 4.2, 0, 3.6, -304, -295.5, n + ' R'], [x - 4.3, x + 4.3, 3.35, 3.7, -304, -295.5, n + ' ceiling']];
const PT = -300.6;
const TABLES: Box[] = [[-0.75, 0.75, 0, 0.56, PT - 0.55, PT + 0.55, 'table'], [39.1, 40.9, 0, 0.56, PT - 1.25, PT - 0.15, 'desk'], [79.35, 80.65, 0, 0.56, PT - 0.5, PT + 0.5, 'coffee table']];
export const SOLIDS: Box[] = [...room(0, 'parlour'), ...room(40, 'office'), ...room(80, 'living'), ...TABLES];
export const LOGIC_SOLIDS: Box[] = [...SOLIDS.filter((b) => b[2] < 1), ...TABLES];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
