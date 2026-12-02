// 09_ten staging (identity timeline). The ten-dollar bill: stranger -> hotel desk -> hotelier -> butcher -> farmer -> feed man -> Mabel
// -> hotel desk -> stranger. Places: Dustville = the downtown block on a sand street (hotel x 39, butcher x 16.9, feed x -12.1,
// tailor x -6.85, all near side, doors z 4.3, sidewalk z 4.3-8.3); interiors + farm from kits/ten (z -200).
import {TOTAL, shotAt, W, T, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {DESK, STAIR_X, LOBBY, BUTCH_COUNTER, PEN, FEED_COUNTER, MACHINE, HALL} from '../../engine/kits/ten/props';
export {TOTAL, shotAt};

export type Loc = 'town' | 'lobby' | 'hall' | 'butcher' | 'farm' | 'feed' | 'tailor';
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: Loc; night: boolean; bill: {p: V3; r?: V3; s?: number} | null; paid: number; weed: number};

const w = (shot: string, word: string, n = 1) => n === 1 ? W(shot, word) : Math.round((T(shot, word, n) - SHOT_REAL[shot]) * 30);
function mv(lf: number, keys: [number, number, number][]): {p: V3; moving: boolean; dir: 1 | -1} {
  if (lf <= keys[0][0]) return {p: [keys[0][1], 0, keys[0][2]], moving: false, dir: 1};
  for (let i = 1; i < keys.length; i++) if (lf < keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1] = keys[i], u = (lf - a) / (b - a);
    return {p: [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], moving: !(x0 === x1 && z0 === z1), dir: x1 >= x0 ? 1 : -1}; }
  const k = keys[keys.length - 1]; return {p: [k[1], 0, k[2]], moving: false, dir: 1};
}
const ease = (u: number) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

// marks
export const COUNTER_BILL: V3 = [DESK[0] + 0.1, 0.905, DESK[2] + 0.15];
export const HOTELIER: V3 = [DESK[0] + 0.1, 0, DESK[2] - 0.75];
export const AT_DESK: V3 = [DESK[0] + 0.1, 0, DESK[2] + 0.85];
export const STAIR_BASE: V3 = [STAIR_X + 0.9, 0, LOBBY[2] + 1.3];
export const BUTCHER_P: V3 = [BUTCH_COUNTER[0] + 0.3, 0, BUTCH_COUNTER[2] - 0.75];
export const AT_BUTCHER: V3 = [BUTCH_COUNTER[0] + 0.3, 0, BUTCH_COUNTER[2] + 0.85];
export const FARMER_P: V3 = [PEN[0] - 2.4, 0, PEN[2] + 1.6];
export const FEEDMAN: V3 = [FEED_COUNTER[0], 0, FEED_COUNTER[2] - 0.75];
export const AT_FEED: V3 = [FEED_COUNTER[0], 0, FEED_COUNTER[2] + 0.85];
export const MABEL_P: V3 = [MACHINE[0] + 0.1, 0, MACHINE[2] + 0.75];
export const CROWD5: [PersonP['who'], number, number][] = [['butcher', -2.3, -0.75], ['farmer', -1.5, 0.25], ['feedman', 2.3, -0.75], ['mabel', 1.5, 0.25]];
const hand = (p: V3, dx = 0.22, y = 0.66): V3 => [p[0] + dx, y, p[2] + 0.2];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 12.0, nStoryCars: 0, loc: 'lobby', night: false, bill: null, paid: 0, weed: -1};
  const who = (w0: PersonP['who'], p: V3, still: [number, ActName, Expr?][], o: Partial<PersonP> = {}) => P.push({who: w0, p, ...seq(lf, still), ...o});
  const runner = (w0: PersonP['who'], keys: [number, number, number][], billDx = 0.25) => { const m = mv(lf, keys);
    P.push(m.moving ? {who: w0, p: m.p, act: 'walk', expr: 'grin', view: 'side', dir: m.dir, pace: 1.8} : {who: w0, p: m.p, act: 'idle', expr: 'happy'});
    st.bill = {p: [m.p[0] + billDx * m.dir, 0.72, m.p[2] + 0.15], r: [0, 0, Math.sin(lf * 0.9) * 0.3]}; return m; };
  switch (s.name) {
    case 'hook': {
      const nb = w('hook', 'nobody');
      st.bill = {p: COUNTER_BILL, r: [-Math.PI / 2, 0, 0.2]};
      who('hotelier', HOTELIER, [[0, 'idle', 'surprised'], [nb, 'shrug', 'smirk']], {gaze: COUNTER_BILL});
      CROWD5.forEach(([wh, dx, dz], i) => who(wh, [AT_DESK[0] + dx, 0, AT_DESK[2] + dz], [[0, 'idle', 'surprised'], [nb + i * 2, 'shrug', 'grin']], {gaze: lf < nb ? COUNTER_BILL : 'cam'}));
      break;
    }
    case 'town': {
      st.loc = 'town'; st.weed = lf / 30;
      who('oldman', [33.5, 0, 6.2], [[0, 'tired', 'tired']], {sweat: true});
      const a = mv(lf, [[0, 31, 7.2], [72, 34.5, 7.2]]); P.push({who: 'woman', p: a.p, act: 'walk', expr: 'tired', view: 'side', dir: 1});
      break;
    }
    case 'owes': {
      st.loc = 'town'; const nb = w('owes', 'Nobody');
      const ring: [PersonP['who'], number, number][] = [['hotelier', 37.4, 6.2], ['butcher', 38.2, 6.6], ['farmer', 39.0, 6.2], ['feedman', 39.8, 6.6], ['mabel', 40.6, 6.2]];
      ring.forEach(([wh, x, z], i) => { const nx = ring[(i + 1) % 5]; who(wh, [x, 0, z], [[0, 'point', 'angry'], [nb, 'shrug', 'sad']], {gaze: [nx[1], 1, nx[2]], talk: lf < nb}); });
      break;
    }
    case 'stranger': {
      st.loc = 'town';
      const cx = 37.5 + 6 * (1 - ease(lf / 26)); st.cars.push({p: [cx, 0, 9.3], ry: 0, col: '#2b2a33', spin: lf * 0.3});
      if (lf > 24) { const m = mv(lf - 24, [[0, 37.6, 8.0], [22, 38.6, 5.4]]); P.push({who: 'stranger', p: m.p, act: m.moving ? 'walk' : 'idle', expr: 'smug', view: 'side', dir: 1}); }
      break;
    }
    case 'desk': {
      const sl = w('desk', 'slaps');
      who('stranger', AT_DESK, [[0, 'idle', 'smug'], [sl - 6, 'point', 'smug']], {gaze: COUNTER_BILL});
      who('hotelier', HOTELIER, [[0, 'idle', 'neutral'], [sl, 'idle', 'surprised']], {gaze: lf < sl ? AT_DESK : COUNTER_BILL});
      if (lf >= sl - 4) st.bill = {p: lf < sl ? [AT_DESK[0] + 0.25, 1.05, AT_DESK[2] + 0.1] : COUNTER_BILL, r: [-Math.PI / 2, 0, 0.2]};
      break;
    }
    case 'rooms': {
      st.bill = {p: COUNTER_BILL, r: [-Math.PI / 2, 0, 0.2]};
      who('stranger', AT_DESK, [[0, 'talk', 'smug'], [w('rooms', 'first'), 'present', 'smirk']], {talk: true, gaze: HOTELIER});
      who('hotelier', HOTELIER, [[0, 'idle', 'happy']], {gaze: AT_DESK});
      break;
    }
    case 'grab': {
      const gr = w('grab', 'grabs');
      const m = mv(lf, [[0, AT_DESK[0] - 1.4, AT_DESK[2] + 0.3], [26, STAIR_X + 0.9, LOBBY[2] + 1.3]]);
      if (lf < 30) P.push({who: 'stranger', p: m.p, act: m.moving ? 'walk' : 'idle', expr: 'smug', view: 'side', dir: -1});
      const run = lf > gr + 6 ? mv(lf - gr - 6, [[0, HOTELIER[0] + 1.9, HOTELIER[2] + 0.05], [10, HOTELIER[0] + 2.0, AT_DESK[2] + 1.0], [30, HOTELIER[0] + 2.0, AT_DESK[2] + 3.0]]) : null;
      if (run) { P.push(run.moving ? {who: 'hotelier', p: run.p, act: 'walk', expr: 'grin', view: 'side', dir: 1, pace: 1.8} : {who: 'hotelier', p: run.p, act: 'idle', expr: 'grin'}); st.bill = {p: hand(run.p), r: [0, 0, 0.3]}; }
      else { who('hotelier', HOTELIER, [[0, 'idle', 'neutral'], [gr - 6, 'present', 'grin']], {gaze: COUNTER_BILL}); st.bill = {p: lf < gr ? COUNTER_BILL : hand(HOTELIER, 0.1, 0.95), r: lf < gr ? [-Math.PI / 2, 0, 0.2] : [0, 0, 0.3]}; }
      break;
    }
    case 'butcher': { st.loc = 'town'; runner('hotelier', [[0, 23.0, 6.2], [s.len, 19.4, 6.2]], -0.25); break; }
    case 'butcher2': {
      st.loc = 'butcher'; const pa = w('butcher2', 'pay');
      who('butcher', BUTCHER_P, [[0, 'cross', 'angry'], [pa, 'present', 'grin']], {gaze: AT_BUTCHER});
      who('hotelier', AT_BUTCHER, [[0, 'present', 'grin']], {gaze: BUTCHER_P});
      st.bill = {p: lerp3(hand(AT_BUTCHER, 0.15, 0.95), hand(BUTCHER_P, -0.1, 0.95), ease((lf - pa) / 8)), r: [0, 0, 0.2]};
      break;
    }
    case 'farmer': { st.loc = 'town'; runner('butcher', [[0, 18.6, 6.3], [s.len, 15.6, 6.3]], -0.25); break; }
    case 'farmer2': {
      st.loc = 'farm'; const pg = w('farmer2', 'pig');
      const b = mv(lf, [[0, FARMER_P[0] + 3.0, FARMER_P[2] + 1.2], [16, FARMER_P[0] + 0.9, FARMER_P[2] + 0.1]]);
      P.push(b.moving ? {who: 'butcher', p: b.p, act: 'walk', expr: 'grin', view: 'side', dir: -1, pace: 1.8} : {who: 'butcher', p: b.p, ...seq(lf, [[0, 'present', 'grin']]), gaze: FARMER_P});
      who('farmer', FARMER_P, [[0, 'idle', 'surprised'], [pg, 'cheer', 'grin']], {gaze: b.p});
      st.bill = {p: lf < pg ? hand(b.p, -0.2) : hand(FARMER_P, 0.2, 0.95), r: [0, 0, 0.25]};
      break;
    }
    case 'feed': { st.loc = 'farm'; runner('farmer', [[0, FARMER_P[0] + 0.4, FARMER_P[2] + 0.4], [s.len, FARMER_P[0] - 3.0, FARMER_P[2] + 0.4]], -0.25); break; }
    case 'feed2': {
      st.loc = 'feed'; const gr = w('feed2', 'grain');
      who('feedman', FEEDMAN, [[0, 'cross', 'smug'], [gr - 4, 'present', 'grin']], {gaze: AT_FEED});
      who('farmer', [AT_FEED[0] - 0.6, 0, AT_FEED[2]], [[0, 'present', 'grin']], {gaze: FEEDMAN});
      st.bill = {p: lerp3(hand(AT_FEED, 0.1, 0.95), hand(FEEDMAN, -0.1, 0.95), ease((lf - gr + 4) / 8)), r: [0, 0, 0.2]};
      break;
    }
    case 'mabel': { st.loc = 'town'; runner('feedman', [[0, -11.2, 6.2], [s.len, -7.8, 6.2]]); break; }
    case 'mabel2': {
      st.loc = 'tailor'; const su = w('mabel2', 'suit');
      const at: V3 = [MABEL_P[0] + 0.9, 0, MABEL_P[2] + 0.35];
      who('mabel', MABEL_P, [[0, 'idle', 'surprised'], [su - 4, 'present', 'happy']], {gaze: at});
      who('feedman', at, [[0, 'present', 'grin'], [su + 10, 'point', 'grin']], {gaze: MABEL_P});
      st.bill = {p: lerp3(hand(at, -0.2, 0.95), hand(MABEL_P, 0.2, 0.95), ease((lf - su + 4) / 8)), r: [0, 0, 0.2]};
      break;
    }
    case 'back': { st.loc = 'tailor'; who('mabel', MABEL_P, [[0, 'think', 'neutral']], {gaze: 'cam'}); st.bill = {p: hand(MABEL_P, 0.2, 0.95), r: [0, 0, 0.2]}; break; }
    case 'back2': { st.loc = 'town'; runner('mabel', [[0, -4.5, 6.4], [s.len, 1.5, 6.4]]); break; }
    case 'lands': {
      const la = w('lands', 'lands'), ju = w('lands', 'just');
      const m = mv(lf, [[0, AT_DESK[0] - 1.0, AT_DESK[2] + 2.5], [la - 4, AT_DESK[0] - 0.6, AT_DESK[2]]]);
      P.push(m.moving ? {who: 'mabel', p: m.p, act: 'walk', expr: 'grin', view: 'side', dir: 1, pace: 1.8} : {who: 'mabel', p: m.p, ...seq(lf - la, [[0, 'point', 'grin'], [10, 'proud', 'proud']]), gaze: HOTELIER});
      who('hotelier', HOTELIER, [[0, 'idle', 'surprised'], [la + 4, 'cheer', 'grin'], [ju, 'idle', 'shock']], {gaze: lf < ju ? COUNTER_BILL : STAIR_BASE});
      st.bill = {p: lf < la ? hand(m.p, 0.2, 0.8) : COUNTER_BILL, r: lf < la ? [0, 0, 0.3] : [-Math.PI / 2, 0, 0.2]};
      if (lf > ju) P.push({who: 'stranger', p: STAIR_BASE, act: 'idle', expr: 'neutral', gaze: [DESK[0], 1, DESK[2]]});
      break;
    }
    case 'down': {
      st.bill = {p: COUNTER_BILL, r: [-Math.PI / 2, 0, 0.2]};
      const sy = w('down', 'says');
      const m = mv(lf, [[0, STAIR_BASE[0], STAIR_BASE[2]], [sy - 2, AT_DESK[0] - 0.4, AT_DESK[2]]]);
      P.push(m.moving ? {who: 'stranger', p: m.p, act: 'walk', expr: 'neutral', view: 'side', dir: 1} : {who: 'stranger', p: m.p, ...seq(lf - sy, [[0, 'shrug', 'smirk']]), talk: true, gaze: HOTELIER});
      who('hotelier', HOTELIER, [[0, 'idle', 'worried'], [sy + 6, 'tired', 'worried']], {gaze: m.p});
      who('mabel', [AT_DESK[0] + 1.4, 0, AT_DESK[2] + 0.3], [[0, 'idle', 'worried']], {gaze: m.p});
      break;
    }
    case 'leaves': {
      const pk = w('leaves', 'picks');
      who('stranger', AT_DESK, [[0, 'present', 'smug'], [pk + 8, 'wink', 'wink']], {gaze: lf < pk + 8 ? COUNTER_BILL : 'cam'});
      who('hotelier', HOTELIER, [[0, 'idle', 'shock']], {gaze: AT_DESK});
      st.bill = {p: lf < pk + 2 ? COUNTER_BILL : hand(AT_DESK, 0.2, 0.8), r: lf < pk + 2 ? [-Math.PI / 2, 0, 0.2] : [0, 0, 0.3]};
      break;
    }
    case 'leaves2': { st.loc = 'town'; st.weed = lf / 30; const cx = 37.5 - 8 * ease(lf / 30); st.cars.push({p: [cx, 0, 9.3], ry: 0, col: '#2b2a33', spin: -lf * 0.4}); break; }
    case 'nobody': {
      st.bill = null; const ea = w('nobody', 'Nobody', 2);
      who('hotelier', HOTELIER, [[0, 'shrug', 'neutral'], [ea, 'think', 'surprised']], {gaze: 'cam'});
      CROWD5.forEach(([wh, dx, dz], i) => who(wh, [AT_DESK[0] + dx, 0, AT_DESK[2] + dz], [[0, 'shrug', 'surprised'], [ea + i * 2, 'idle', 'happy']], {gaze: HOTELIER}));
      break;
    }
    case 'night': { st.night = true; st.loc = 'town'; break; }
    case 'night2': {
      st.night = true; const dm = w('night2', 'dime');
      st.paid = cl((lf - 4) / Math.max(1, dm - 14));
      who('hotelier', [LOBBY[0] + 3.3, 0, LOBBY[2] + 0.4], [[0, 'idle', 'happy'], [dm - 8, 'wink', 'wink']], {gaze: lf < dm - 8 ? [LOBBY[0] + 4.42, 1.9, LOBBY[2] + 0.2] : 'cam'});
      break;
    }
  }
  void HALL;
  autoGaze(P, []);
  return st;
}
