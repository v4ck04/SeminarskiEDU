// 06_pie staging (identity timeline). Places: Rosa's bakery = the grocery front (door x 0, z 4.3; sidewalk z 4.3-8.3) and its
// interior (counter at z -0.7, chalk wall at z -2.08); the bank = the far-side BOOKS unit (x -1..5, door x 2, facade z 22).
import {TOTAL, shotAt, W, T, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {PieP} from '../../engine/kits/pie/props';
export {TOTAL, shotAt};

type Lines = [string, number, string?][];
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: 'out' | 'in'; sign: number; stand: boolean; tally: Lines | null; card: Lines | null; closed: boolean; pies: PieP[]; tin: number; standTin: number; wall: number;
  chains: number; paper: number; cigar: number; hat: V3 | null; eggs: number; flour: number; wood: number; jar: {p: V3; fill: number; tilt: number} | null; coin: V3 | null};

const w = (shot: string, word: string, n = 1) => n === 1 ? W(shot, word) : Math.round((T(shot, word, n) - SHOT_REAL[shot]) * 30);
function mv(lf: number, keys: [number, number, number][]): {p: V3; moving: boolean; dir: 1 | -1} {
  if (lf <= keys[0][0]) return {p: [keys[0][1], 0, keys[0][2]], moving: false, dir: 1};
  for (let i = 1; i < keys.length; i++) if (lf < keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1] = keys[i], u = (lf - a) / (b - a);
    return {p: [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], moving: !(x0 === x1 && z0 === z1), dir: x1 >= x0 ? 1 : -1}; }
  const k = keys[keys.length - 1]; return {p: [k[1], 0, k[2]], moving: false, dir: 1};
}
function walker(who: PersonP['who'], lf: number, keys: [number, number, number][], still: [number, ActName, Expr?][], o: Partial<PersonP> = {}): PersonP {
  const m = mv(lf, keys);
  return m.moving ? {who, p: m.p, act: 'walk', expr: 'happy', view: 'side', dir: m.dir, ...o} : {who, p: m.p, ...seq(lf, still)};
}
/** a pie carried in front of a person at p */
const carried = (p: V3, dx = 0.0): PieP => ({p: [p[0] + dx, 0.5, p[2] + 0.16], s: 0.85});

// fixed marks
export const ROSA_OUT: V3 = [0.55, 0, 4.85];
export const ROSA_IN: V3 = [0.1, 0, -1.4];
export const STAND: V3 = [1.45, 0, 5.15];
export const SLATE: V3 = [-1.45, 0, 5.45];
export const TIN_IN: V3 = [0.95, 0.72, -0.62];
export const BANK_DOOR: V3 = [13.25, 1.25, 21.93];
const BANKER: V3 = [14.0, 0, 20.85];
const PIE_TODAY: Lines = [['PIE TODAY', 1.1], ['·', 0.4, '#f2b234'], ['PAY', 1, '#f2b234'], ['TOMORROW', 1, '#f2b234']];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], PI: PieP[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10.2, nStoryCars: 0,
    loc: 'out', sign: 1, stand: true, tally: null, card: null, closed: false, pies: PI, tin: 0, standTin: 0, wall: 0,
    chains: 0, paper: 0, cigar: -1, hat: null, eggs: 0, flour: 0, wood: 0, jar: null, coin: null};
  const rosaIn = (still: [number, ActName, Expr?][], o: Partial<PersonP> = {}) => { st.loc = 'in'; P.push({who: 'baker', p: ROSA_IN, ...seq(lf, still), ...o}); };
  switch (s.name) {
    case 'hook': {
      const give = w('hook', 'and'), tell = w('hook', 'told');
      P.push({who: 'baker', p: ROSA_OUT, ...seq(lf, [[0, 'present', 'happy'], [tell, 'point', 'grin']]), pointUp: false, gaze: lf < tell ? [1.4, 1, 5.7] : 'cam'});
      P.push({who: 'woman', p: [1.45, 0, 5.85], ...seq(lf, [[0, 'idle', 'surprised'], [give, 'cheer', 'grin']]), gaze: ROSA_OUT});
      PI.push(lf < give ? {p: [1.0, 0.62, 5.35], s: 0.9} : carried([1.45, 0, 5.85]));
      const a = walker('oldman', lf, [[0, 2.6, 6.6], [110, 6.4, 6.6]], [[0, 'idle', 'happy']]); P.push(a); PI.push(carried(a.p));
      break;
    }
    case 'town': {
      st.sign = 0; st.stand = false; st.closed = true;
      const nb = w('town', 'Nobody');
      P.push({who: 'man', p: [-2.6, 0, 6.3], ...seq(lf, [[0, 'idle', 'tired'], [nb - 4, 'shrug', 'sad']]), gaze: 'cam'});
      P.push(walker('grandma', lf, [[0, -9, 7.2], [90, -6.2, 7.2]], [[0, 'tired', 'tired']], {expr: 'tired'}));
      P.push({who: 'mechanic', p: [3.6, 0, 5.9], ...seq(lf, [[0, 'cross', 'sad']]), gaze: [-2.6, 1, 6.3]});
      P.push({who: 'paperboy', p: [-5.0, 0, 6.0], ...seq(lf, [[0, 'slump', 'sad']])});
      break;
    }
    case 'bank': {
      st.sign = 0; st.stand = false; st.closed = true;
      P.push({who: 'banker', p: BANKER, ...seq(lf, [[0, 'cross', 'smug'], [w('bank', 'bank') - 2, 'proud', 'smug']]), gaze: 'cam'});
      break;
    }
    case 'sign': {
      const sg = w('sign', 'sign'), pie = w('sign', 'Pie');
      st.sign = cl((lf - sg + 2) / 8); st.stand = lf >= sg;
      P.push({who: 'baker', p: [-0.65, 0, 5.05], ...seq(lf, [[0, 'idle', 'happy'], [sg - 4, 'point', 'happy'], [pie, 'present', 'proud']]), gaze: lf < pie ? SLATE : 'cam'});
      break;
    }
    case 'banker': {
      const la = w('banker', 'laughs'), dr = w('banker', 'drops'), lady = w('banker', 'Lady'), tm = w('banker', 'tomorrow');
      st.cigar = cl((lf - dr) / 10);
      P.push({who: 'banker', p: BANKER, ...seq(lf, [[0, 'idle', 'smirk'], [la - 3, 'cheer', 'grin'], [lady - 3, 'point', 'smug']]), talk: lf >= lady, gaze: ROSA_OUT});
      P.push({who: 'baker', p: ROSA_OUT, ...seq(lf, [[0, 'idle', 'happy'], [tm, 'cross', 'smirk']]), gaze: lf < tm + 20 ? [BANKER[0], 1, BANKER[2]] : 'cam'});
      PI.push({p: [STAND[0] - 0.25, 0.72, STAND[2]], s: 0.9}, {p: [STAND[0] + 0.12, 0.72, STAND[2] + 0.02], s: 0.9});
      break;
    }
    case 'day1': {
      const z = w('day1', 'zero');
      st.tally = [['DAY 1', 1.1], ['PIES OUT', 0.6], [String(Math.min(40, Math.max(0, Math.round((lf - 10) * 40 / Math.max(1, z - 10))))), 1.4, '#f2b234'], ['CENTS BACK', 0.6], [lf >= z ? '0' : '?', 1.4, '#f28a7a']];
      P.push({who: 'baker', p: ROSA_OUT, ...seq(lf, [[0, 'present', 'happy'], [z - 2, 'shrug', 'smirk']]), gaze: lf < z ? [1.4, 1, 5.9] : 'cam'});
      const ppl: [PersonP['who'], number, number, number, number][] = [['shopper', 3.4, 5.95, 1, 0], ['paperboy', 0.2, 6.4, -1, 0], ['youngman', 4.4, 6.85, 1, 0], ['nurse', 5.4, 7.75, 1, 0]];
      for (const [wh, x0, zz, d, o] of ppl) { const x = x0 + d * Math.max(0, lf + o) * 0.04; const p: V3 = [x, 0, zz]; P.push({who: wh, p, act: 'walk', expr: 'happy', view: 'side', dir: d as 1 | -1}); PI.push(carried(p)); }
      break;
    }
    case 'day2': {
      st.card = [['DAY 2', 1]];
      const dm = w('day2', 'dime'), te = w('day2', 'teacher'), kd = w('day2', 'kid'), pn = w('day2', 'pennies');
      rosaIn([[0, 'idle', 'happy'], [dm, 'present', 'surprised'], [te + 4, 'cheer', 'grin']], {gaze: lf < te ? [-0.8, 1, 0.2] : lf < kd ? [0.2, 1, 0.35] : [1.05, 0.8, 0.2]});
      P.push({who: 'man', p: [-0.8, 0, 0.2], ...seq(lf, [[0, 'idle', 'happy'], [dm - 6, 'present', 'happy']]), gaze: ROSA_IN});
      if (lf >= te - 12) P.push({who: 'teacher', p: [0.2, 0, 0.35], ...seq(lf - te, [[-12, 'idle', 'happy'], [-2, 'present', 'happy']]), gaze: ROSA_IN});
      if (lf >= kd - 12) P.push({who: 'kid', p: [1.05, 0, 0.2], ...seq(lf - kd, [[-12, 'bounce', 'grin'], [0, 'present', 'grin']]), gaze: ROSA_IN});
      if (lf >= dm - 4 && lf < dm + 8) { const u = cl((lf - dm + 4) / 12); st.coin = [-0.55 + (TIN_IN[0] + 0.55) * u, 0.8 + Math.sin(u * Math.PI) * 0.25, 0.0 + (TIN_IN[2] - 0.0) * u]; }
      st.tin = (lf >= dm + 8 ? 1 : 0) + (lf >= te + 6 ? 3 : 0) + (lf >= pn ? Math.min(22, Math.round((lf - pn) * 1.2)) : 0);
      if (lf >= kd - 12) st.jar = {p: [1.0, lf >= pn - 4 ? 0.8 : 0.48, lf >= pn - 4 ? -0.35 : 0.42], fill: 1 - cl((lf - pn) / 20) * 0.8, tilt: lf >= pn - 4 ? 1.9 : 0};
      break;
    }
    case 'friday': {
      st.tally = [['FRIDAY', 1], ['PAID', 0.7], ['HALF', 1.3, '#f2b234'], ['THE TOWN', 0.7]];
      const ppl: PersonP['who'][] = ['woman', 'teacher', 'oldman', 'shopper2', 'cop', 'youngwoman', 'preacher'];
      ppl.forEach((wh, i) => P.push({who: wh, p: [2.4 + i * 0.85, 0, 5.75 + (i % 2) * 0.25], ...seq(lf + i * 5, [[0, 'idle', 'happy'], [30, 'present', 'grin']]), gaze: [0.3, 1, 4.6]}));
      P.push({who: 'man', p: [1.5, 0, 5.75], ...seq(lf, [[0, 'present', 'happy']]), gaze: [0.3, 1, 4.6]});
      break;
    }
    case 'goods': {
      st.card = [['FRIDAY', 1]]; st.tin = 40;
      const e = w('goods', 'eggs'), fl = w('goods', 'flour'), fw = w('goods', 'firewood');
      st.eggs = cl((lf - e + 2) / 6); st.flour = cl((lf - fl + 2) / 6); st.wood = cl((lf - fw + 2) / 6);
      rosaIn([[0, 'idle', 'happy'], [e, 'present', 'surprised'], [fw + 4, 'cheer', 'grin']]);
      P.push({who: 'grandma', p: [-0.95, 0, 0.25], ...seq(lf, [[0, 'idle', 'happy'], [e - 6, 'present', 'happy']]), gaze: ROSA_IN});
      P.push({who: 'mechanic', p: [0.6, 0, 0.3], ...seq(lf, [[0, 'idle', 'neutral'], [fl - 6, 'present', 'grin']]), gaze: ROSA_IN});
      P.push({who: 'rancher', p: [1.5, 0, 0.25], ...seq(lf, [[0, 'idle', 'neutral'], [fw - 6, 'flex', 'grin']]), gaze: ROSA_IN});
      break;
    }
    case 'monday': {
      st.clock = 9.0; st.sign = 1;
      const ch = w('monday', 'Chains'), ev = w('monday', "Everyone's"), gone = w('monday', 'gone');
      st.chains = cl((lf - ch + 3) / 6); st.paper = cl((lf - ch - 4) / 6);
      const crowd: [PersonP['who'], number, number][] = [['woman', 11.9, 19.8], ['man', 12.55, 20.45], ['teacher', 14.1, 20.45], ['oldman', 15.2, 19.8], ['shopper', 10.9, 20.45], ['cop', 10.6, 19.6], ['grandma', 11.2, 19.2], ['kid', 14.6, 19.2]];
      for (const [wh, x, z] of crowd) P.push({who: wh, p: [x, 0, z], ...seq(lf, [[0, 'idle', 'worried'], [ch, 'idle', 'shock'], [ev, 'tired', 'sad'], [gone, 'slump', 'sad']]), gaze: lf < ev ? [BANK_DOOR[0], 1.2, BANK_DOOR[2]] : 'cam'});
      P.push({who: 'baker', p: ROSA_OUT, ...seq(lf, [[0, 'idle', 'worried']]), gaze: [13.25, 1, 20]});
      break;
    }
    case 'where': {
      st.chains = 1; st.paper = 1;
      const tr = w('where', 'trust');
      const crowd: [PersonP['who'], number, number][] = [['woman', 11.9, 19.8], ['man', 12.55, 20.45], ['teacher', 14.1, 20.45], ['oldman', 15.2, 19.8], ['shopper', 10.9, 20.45], ['cop', 10.6, 19.6], ['grandma', 11.2, 19.2], ['kid', 14.6, 19.2]];
      for (const [wh, x, z] of crowd) P.push({who: wh, p: [x, 0, z], ...seq(lf, [[0, 'slump', 'sad'], [tr - 10, 'think', 'worried']]), gaze: [0.5, 1, 5]});
      P.push({who: 'baker', p: ROSA_OUT, ...seq(lf, [[0, 'idle', 'neutral'], [tr, 'proud', 'smirk']]), gaze: 'cam'});
      break;
    }
    case 'tin': {
      st.card = null; st.tin = 70;
      const ev = w('tin', 'Every'), co = w('tin', 'coin'), wl = w('tin', 'wall');
      st.wall = Math.round(cl((lf - ev + 4) / Math.max(1, wl - ev + 4)) * 14);
      rosaIn([[0, 'present', 'proud'], [ev, 'point', 'happy']], {pointUp: true, gaze: lf < ev ? 'cam' : [0, 1.8, -2.08]});
      P.push({who: 'youngwoman', p: [-0.7, 0, 0.25], ...seq(lf, [[0, 'idle', 'happy'], [co - 6, 'present', 'grin']]), gaze: ROSA_IN});
      P.push({who: 'oldman', p: [0.75, 0, 0.45], ...seq(lf, [[0, 'idle', 'happy']]), gaze: [0, 1.8, -2.08]});
      if (lf >= co - 4 && lf < co + 8) { const u = cl((lf - co + 4) / 12); st.coin = [-0.5 + (TIN_IN[0] + 0.5) * u, 0.8 + Math.sin(u * Math.PI) * 0.25, 0.1 + (TIN_IN[2] - 0.1) * u]; }
      break;
    }
    case 'later': {
      st.tally = [['1932', 1.4, '#f2b234'], ['PIE TODAY', 0.7], ['PAY TOMORROW', 0.7]];
      const m = mv(lf, [[0, 2.2, 11.0], [60, 1.1, 7.2], [72, 0.4, 5.3]]);
      P.push(m.moving ? {who: 'bankerbare', p: m.p, act: 'tiredWalk', expr: 'worried', view: 'side', dir: m.dir} : {who: 'bankerbare', p: m.p, act: 'tired', expr: 'worried'});
      st.hat = [m.p[0] + 0.05, 0.55, m.p[2] + 0.16];
      P.push({who: 'youngwoman', p: [-1.7, 0, 6.3], ...seq(lf, [[0, 'idle', 'surprised'], [40, 'idle', 'smirk']]), gaze: m.p}); PI.push(carried([-1.7, 0, 6.3]));
      P.push({who: 'paperboy', p: [2.9, 0, 6.0], ...seq(lf, [[0, 'point', 'grin']]), gaze: m.p});
      P.push({who: 'woman', p: [3.7, 0, 5.6], ...seq(lf, [[0, 'cross', 'smirk']]), gaze: m.p}); PI.push(carried([3.7, 0, 5.6]));
      break;
    }
    case 'hat': {
      st.tin = 80; st.wall = 14;
      const nd = w('hat', 'needs');
      rosaIn([[0, 'cross', 'smug']], {gaze: [-0.3, 1, 0.35]});
      P.push({who: 'bankerbare', p: [-0.3, 0, 0.35], ...seq(lf, [[0, 'tired', 'worried'], [nd - 4, 'shrug', 'sad']]), talk: lf >= nd - 2, gaze: ROSA_IN});
      st.hat = [-0.28, 0.55, 0.52];
      break;
    }
    case 'slide': {
      st.tin = 80; st.wall = 14;
      const sl = w('slide', 'slides'), ct = w('slide', 'counter'), pay = w('slide', 'Pay');
      rosaIn([[0, 'idle', 'smirk'], [sl - 4, 'present', 'happy'], [pay - 2, 'wink', 'wink']], {gaze: lf < pay - 2 ? [-0.3, 1, 0.35] : 'cam'});
      P.push({who: 'bankerbare', p: [-0.3, 0, 0.35], ...seq(lf, [[0, 'tired', 'worried'], [ct, 'idle', 'surprised'], [pay + 6, 'cheer', 'happy']]), gaze: lf < ct ? [0, 0.72, -0.6] : ROSA_IN});
      st.hat = [-0.28, 0.55, 0.52];
      const u = cl((lf - sl) / Math.max(1, ct - sl)), e = u * u * (3 - 2 * u);
      PI.push({p: [0.1 - 0.3 * e, 0.72, -0.85 + 0.4 * e], s: 0.95});
      break;
    }
  }
  autoGaze(P, []);
  return st;
}
