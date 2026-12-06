// 12_chair staging (identity timeline). Main Street = the downtown block: Gus's one-chair shop = the BARBER SHOP unit (x -20..-14.6,
// near side, facade z 4.12, door x -17.3); the Royal Salon = the far-side DEPARTMENT STORE unit (x -18.5..-12, facade z 22, centre
// x -15.25), straight across. Interiors (kits/barber): GUS_SHOP (0,0,-350), ROYAL (0,0,-400).
// SITTING: a customer in the barber chair sits on the FRONT of the seat (hips 0.24 m ahead of the chair centre) so the shins hang in
// front of the cushion onto the footrest, under a cape; people on kitchen chairs are shown in PROFILE (knees bent 90 deg, feet on the
// ground), never with their legs swallowed by the seat.
import {TOTAL, shotAt, W, T, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {GUS_CHAIR, ROYAL_CHAIRS, GUS_SHOP, ROYAL, BARBER_HIP, KITCHEN_HIP, barberSit} from '../../engine/kits/barber/props';
export {TOTAL, shotAt};

export type Loc = 'street' | 'gus' | 'royal';
export type ChairP = {p: V3; ry: number};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: Loc; dusk: boolean; capes: {p: V3; k: number; striped?: boolean; dir?: number}[]; snip: {p: V3; s: number} | null; clips: V3 | null; chairs: ChairP[];
  checkers: {p: V3; move: number} | null; half: number; signPop: number; laugh: number};

const w = (shot: string, word: string, n = 1) => n === 1 ? W(shot, word) : Math.round((T(shot, word, n) - SHOT_REAL[shot]) * 30);
function mv(lf: number, keys: [number, number, number][]): {p: V3; moving: boolean; dir: 1 | -1} {
  if (lf <= keys[0][0]) return {p: [keys[0][1], 0, keys[0][2]], moving: false, dir: 1};
  for (let i = 1; i < keys.length; i++) if (lf < keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1] = keys[i], u = (lf - a) / (b - a);
    return {p: [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], moving: !(x0 === x1 && z0 === z1), dir: x1 >= x0 ? 1 : -1}; }
  const k = keys[keys.length - 1]; return {p: [k[1], 0, k[2]], moving: false, dir: 1};
}

// ---- marks
export const GUS_DOOR: V3 = [-17.3, 0, 5.0];
export const GUS_SIGN: V3 = [-17.3, 3.62, 4.27];
export const POLE: V3 = [-16.0, 2.05, 4.42];
export const ROYAL_SIGN: V3 = [-15.25, 3.62, 21.86];
export const ROYAL_DOOR: V3 = [-15.25, 0, 20.9];
export const SITTER: V3 = barberSit(GUS_CHAIR);          // in the seat, profile facing screen-left, shins over the footrest
export const GUS_AT: V3 = [GUS_CHAIR[0] + 0.62, 0, GUS_CHAIR[2] + 0.42];   // Gus behind the backrest (camera-right), working on the head
export const HEAD: V3 = [SITTER[0], BARBER_HIP + 0.7, SITTER[2]];
const SCISS: V3 = [SITTER[0] + 0.26, BARBER_HIP + 0.8, SITTER[2] + 0.12];
const royalSitter = (i: number): V3 => barberSit(ROYAL_CHAIRS[i]);
const royalBarber = (i: number): V3 => [ROYAL_CHAIRS[i][0] + 0.58, 0, ROYAL_CHAIRS[i][2] + 0.42];
/** the sidewalk line: kitchen chairs facing -x (toward Gus's door), people in profile */
export const LINE_Z = 5.75;
const LINE_X = (i: number) => -15.4 + i * 1.05;
export const CHECKERS: V3 = [-8.9, 0, 6.6];
const LINERS: PersonP['who'][] = ['oldman', 'man', 'youngwoman', 'walter', 'farmer', 'woman', 'mailman', 'shopper', 'grandma', 'youngman', 'butcher', 'shopper2'];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10.5, nStoryCars: 0,
    loc: 'street', dusk: false, capes: [], snip: null, clips: null, chairs: [], checkers: null, half: 0, signPop: 0, laugh: 0};
  const who = (w0: PersonP['who'], p: V3, still: [number, ActName, Expr?][], o: Partial<PersonP> = {}) => P.push({who: w0, p, ...seq(lf, still), ...o});
  /** a seated customer in Gus's chair (profile, facing screen-left) with the cape */
  const customer = (w0: PersonP['who'], still: [number, ActName, Expr?][], o: Partial<PersonP> = {}, cape = 1) => { who(w0, SITTER, still, {sit: true, seat: BARBER_HIP, view: 'side', dir: -1, ...o}); st.capes.push({p: SITTER, k: cape, dir: -1}); };
  const cutting = (k = 1) => { st.snip = {p: SCISS, s: Math.abs(Math.sin(lf * 0.55))}; if (k) st.clips = HEAD; };
  /** people sitting in the line: n kitchen chairs from the door, profile view facing the door */
  const sitLine = (n: number, from = 0, talkers: number[] = []) => { for (let i = from; i < from + n; i++) { const p: V3 = [LINE_X(i), 0, LINE_Z];
    st.chairs.push({p, ry: -Math.PI / 2}); who(LINERS[i % LINERS.length], [p[0] + 0.06, 0, p[2] + 0.17], [[0, i % 3 === 0 ? 'cross' : 'idle', i % 2 ? 'happy' : 'neutral']],
      {sit: true, seat: KITCHEN_HIP, view: 'side', dir: -1, talk: talkers.includes(i), gaze: talkers.includes(i) ? [p[0] + 1.05, 1.2, p[2]] : undefined}); } };
  const standLine = (n: number, from = 0) => { for (let i = from; i < from + n; i++) who(LINERS[(i + 5) % LINERS.length], [LINE_X(i), 0, LINE_Z - 0.2 + (i % 2) * 0.25], [[0, i % 3 ? 'idle' : 'cross', i % 2 ? 'happy' : 'neutral']], {view: 'side', dir: -1}); };
  switch (s.name) {
    case 'hook': {
      st.loc = 'gus';
      who('gus', [GUS_CHAIR[0] + 0.75, 0, GUS_CHAIR[2] + 0.35], [[0, 'idle', 'happy'], [w('hook', 'only') - 6, 'present', 'proud']], {gaze: lf < w('hook', 'only') ? GUS_CHAIR : 'cam'});
      break;
    }
    case 'laugh': {
      st.laugh = 1;
      who('gus', [-17.3, 0, 4.9], [[0, 'idle', 'happy'], [20, 'shrug', 'smirk']], {gaze: 'cam'});
      const L: [PersonP['who'], number, number][] = [['man', -19.4, 6.7], ['woman', -18.2, 7.3], ['butcher', -14.9, 7.0], ['kid', -16.6, 7.6], ['shopper2', -14.4, 6.6]];
      L.forEach(([wh, x, z], i) => who(wh, [x, 0, z], [[0, 'idle', 'surprised'], [3 + i * 3, i % 2 ? 'cheer' : 'point', 'grin']], {gaze: GUS_SIGN}));
      break;
    }
    case 'line': {
      sitLine(8, 0, [2, 5]); standLine(3, 8);
      who('gus', [-17.0, 0, 5.15], [[0, 'present', 'happy']], {gaze: [LINE_X(0), 1, LINE_Z]});
      break;
    }
    case 'year': {
      const a = mv(lf, [[0, -11.5, 6.0], [62, -16.6, 5.4]]);
      P.push(a.moving ? {who: 'gus', p: a.p, act: 'walk', expr: 'happy', view: 'side', dir: -1} : {who: 'gus', p: a.p, act: 'present', expr: 'proud', gaze: GUS_SIGN});
      who('mailman', [-21.6, 0, 7.4], [[0, 'idle', 'neutral']], {gaze: a.p});
      break;
    }
    case 'royal': {
      who('royal', [-14.4, 0, 20.7], [[0, 'proud', 'smug']], {gaze: 'cam'});
      who('barb1', [-16.3, 0, 20.75], [[0, 'cross', 'smug']], {gaze: [-14.4, 1, 20.7]});
      break;
    }
    case 'eight': {
      st.loc = 'royal';
      ROYAL_CHAIRS.forEach((_, i) => { who(i % 2 ? 'barb2' : 'barb1', royalBarber(i), [[0, i % 2 ? 'push' : 'present', 'neutral']], {gaze: [royalSitter(i)[0], 1.4, royalSitter(i)[2]], seed: i * 3.1});
        who((['man', 'youngman', 'walter', 'farmer', 'mailman', 'oldman', 'butcher', 'shopper'] as PersonP['who'][])[i], royalSitter(i), [[0, 'idle', i % 3 ? 'neutral' : 'tired']], {sit: true, seat: BARBER_HIP, view: 'side', dir: -1, seed: i * 1.7});
        st.capes.push({p: royalSitter(i), k: 1, striped: true, dir: -1}); });
      who('royal', [ROYAL[0] + 6.0, 0, ROYAL[2] + 2.3], [[0, 'present', 'proud'], [w('eight', 'Fast') - 2, 'point', 'smug']], {gaze: 'cam', talk: false});
      break;
    }
    case 'gus': { st.loc = 'gus'; who('gus', [GUS_CHAIR[0] + 0.6, 0, GUS_CHAIR[2] + 0.3], [[0, 'present', 'happy']], {gaze: GUS_CHAIR}); break; }
    case 'rule': {
      st.loc = 'gus'; const sat = w('rule', 'customer');
      who('gus', GUS_AT, [[0, 'idle', 'happy'], [w('rule', 'one') - 4, 'point', 'smirk'], [w('rule', 'nobody') - 3, 'present', 'happy']], {pointUp: true, gaze: 'cam'});
      if (lf >= sat - 8) customer('oldman', [[0, 'idle', 'happy']], {gaze: [GUS_AT[0], 1.2, GUS_AT[2]]}, cl((lf - sat + 8) / 10));
      else { const a = mv(lf, [[0, -1.9, -349.3], [sat - 8, SITTER[0], SITTER[2]]]); P.push({who: 'oldman', p: a.p, act: 'walk', expr: 'happy', view: 'side', dir: 1}); }
      break;
    }
    case 'people': {
      st.laugh = 1;
      who('royal', [-14.2, 0, 19.9], [[0, 'point', 'grin']], {gaze: GUS_SIGN});
      who('barb1', [-16.6, 0, 20.3], [[0, 'cheer', 'grin']], {gaze: GUS_SIGN}); who('barb2', [-12.9, 0, 20.4], [[4, 'point', 'grin']], {gaze: GUS_SIGN});
      who('woman', [-18.2, 0, 19.6], [[0, 'idle', 'grin'], [8, 'point', 'grin']], {gaze: GUS_SIGN});
      break;
    }
    case 'starve': { who('royal', [-9.6, 0, 19.7], [[0, 'point', 'smug'], [w('starve', 'starve') - 3, 'shrug', 'grin']], {talk: true, gaze: 'cam'}); break; }
    case 'talk': {
      st.loc = 'gus'; cutting();
      customer('youngman', [[0, 'idle', 'neutral'], [w('talk', 'talking') - 4, 'shrug', 'worried']], {talk: lf > w('talk', 'talking') - 4, gaze: 'cam'});
      who('gus', GUS_AT, [[0, 'present', 'neutral']], {gaze: HEAD});
      break;
    }
    case 'job': case 'wife': case 'debts': {
      st.loc = 'gus'; cutting();
      const c = ({job: ['mailman', 'tired', 'tired'], wife: ['farmer', 'shrug', 'worried'], debts: ['man', 'slump', 'sad']} as Record<string, [PersonP['who'], ActName, Expr]>)[s.name];
      customer(c[0], [[0, c[1], c[2]]], {talk: true, gaze: [GUS_AT[0], 1.2, GUS_AT[2]]});
      who('gus', GUS_AT, [[0, 'present', 'neutral']], {gaze: HEAD});
      break;
    }
    case 'listen': {
      st.loc = 'gus'; cutting();
      customer('man', [[0, 'slump', 'sad'], [24, 'idle', 'happy']], {talk: lf < 24, gaze: [GUS_AT[0], 1.2, GUS_AT[2]]});
      who('gus', GUS_AT, [[0, 'present', 'happy'], [20, 'present', 'happy']], {gaze: HEAD});
      break;
    }
    case 'walk': {
      const a = mv(lf, [[0, -16.7, 4.9], [80, -12.6, 6.4]]);
      P.push(a.moving ? {who: 'man', p: a.p, act: 'bounce', expr: 'grin', view: 'side', dir: 1} : {who: 'man', p: a.p, act: 'cheer', expr: 'grin', gaze: 'cam'});
      who('gus', [-17.6, 0, 4.85], [[0, 'wave', 'happy']], {gaze: a.p});
      break;
    }
    case 'word': {
      who('woman', [-9.2, 0, 6.4], [[0, 'talk', 'grin']], {talk: true, gaze: [-8.4, 1.3, 6.6]});
      who('youngwoman', [-8.4, 0, 6.6], [[0, 'idle', 'surprised'], [14, 'cheer', 'grin']], {gaze: [-9.2, 1.3, 6.4]});
      who('oldman', [-10.4, 0, 6.9], [[0, 'lookSide', 'happy']], {gaze: GUS_SIGN});
      break;
    }
    case 'grew': { standLine(10, 0); who('gus', [-17.1, 0, 5.1], [[0, 'idle', 'surprised']], {gaze: [LINE_X(6), 1, LINE_Z]}); break; }
    case 'chairs': {
      sitLine(7, 0, [1, 4]);
      const a = mv(lf, [[0, -4.4, 6.3], [60, LINE_X(7) + 0.05, LINE_Z]]);   // the last one walks in and sits down
      st.chairs.push({p: [LINE_X(7), 0, LINE_Z], ry: -Math.PI / 2});
      if (a.moving) P.push({who: 'shopper2', p: a.p, act: 'walk', expr: 'happy', view: 'side', dir: -1});
      else who('shopper2', [LINE_X(7) + 0.06, 0, LINE_Z + 0.17], [[0, 'cross', 'happy']], {sit: true, seat: KITCHEN_HIP, view: 'side', dir: -1});
      break;
    }
    case 'checkers': {
      const mvK = cl((lf - 18) / 10);
      st.checkers = {p: CHECKERS, move: mvK}; sitLine(5, 0);
      st.chairs.push({p: [CHECKERS[0] - 0.5, 0, CHECKERS[2]], ry: Math.PI / 2}, {p: [CHECKERS[0] + 0.5, 0, CHECKERS[2]], ry: -Math.PI / 2});
      who('walter', [CHECKERS[0] - 0.56, 0, CHECKERS[2] + 0.17], [[0, 'think', 'smirk'], [28, 'cheer', 'grin']], {sit: true, seat: KITCHEN_HIP, view: 'side', dir: 1, gaze: CHECKERS});
      who('butcher', [CHECKERS[0] + 0.56, 0, CHECKERS[2] + 0.17], [[0, 'cross', 'neutral'], [30, 'shrug', 'surprised']], {sit: true, seat: KITCHEN_HIP, view: 'side', dir: -1, gaze: CHECKERS});
      break;
    }
    case 'friends': {
      st.checkers = {p: CHECKERS, move: 1}; sitLine(5, 0, [2, 3]);
      st.chairs.push({p: [CHECKERS[0] - 0.5, 0, CHECKERS[2]], ry: Math.PI / 2}, {p: [CHECKERS[0] + 0.5, 0, CHECKERS[2]], ry: -Math.PI / 2});
      who('walter', [CHECKERS[0] - 0.56, 0, CHECKERS[2] + 0.17], [[0, 'cheer', 'grin']], {sit: true, seat: KITCHEN_HIP, view: 'side', dir: 1, talk: true, gaze: [CHECKERS[0] + 0.56, 1.0, CHECKERS[2]]});
      who('butcher', [CHECKERS[0] + 0.56, 0, CHECKERS[2] + 0.17], [[0, 'idle', 'grin'], [20, 'cheer', 'grin']], {sit: true, seat: KITCHEN_HIP, view: 'side', dir: -1, gaze: [CHECKERS[0] - 0.56, 1.0, CHECKERS[2]]});
      break;
    }
    case 'cut': {
      st.half = cl((lf - w('cut', 'half') + 6) / 8);
      who('royal', [-13.6, 0, 20.4], [[0, 'present', 'smug'], [w('cut', 'half'), 'point', 'proud']], {gaze: lf < w('cut', 'half') ? 'cam' : [-15.25, 2, 21.6], pointUp: true});
      break;
    }
    case 'nobody': {
      st.loc = 'royal'; st.half = 1;
      [0, 2, 3, 5, 7].forEach((i, k) => who(i % 2 ? 'barb2' : 'barb1', royalSitter(i), [[0, k % 2 ? 'cross' : 'slump', k % 2 ? 'tired' : 'sad']], {sit: true, seat: BARBER_HIP, view: 'side', dir: -1, seed: i}));
      who('royal', [ROYAL[0] + 0.7, 0, ROYAL[2] + 1.4], [[0, 'idle', 'worried'], [14, 'slump', 'sad']], {gaze: [ROYAL[0] + 6, 1.5, ROYAL[2] + 3]});
      break;
    }
    case 'evening': {
      st.loc = 'gus'; st.dusk = true; const sat = w('evening', 'sat');
      who('gus', GUS_AT, [[0, 'idle', 'surprised'], [sat + 6, 'present', 'happy']], {gaze: lf < sat ? [-1.2, 1.5, -348.6] : HEAD});
      if (lf >= sat - 2) customer('royal', [[0, 'idle', 'tired']], {gaze: [GUS_AT[0], 1.2, GUS_AT[2]]}, cl((lf - sat - 4) / 10));
      else { const a = mv(lf, [[0, -2.2, -348.4], [sat - 2, SITTER[0], SITTER[2]]]); P.push(a.moving ? {who: 'royal', p: a.p, act: 'tiredWalk', expr: 'tired', view: 'side', dir: 1} : {who: 'royal', p: a.p, act: 'idle', expr: 'tired', gaze: GUS_AT}); }
      break;
    }
    case 'secret': { st.loc = 'gus'; st.dusk = true; customer('royal', [[0, 'shrug', 'worried']], {talk: true, gaze: [GUS_AT[0], 1.2, GUS_AT[2]]}); who('gus', GUS_AT, [[0, 'idle', 'happy']], {gaze: HEAD}); break; }
    case 'smiled': { st.loc = 'gus'; st.dusk = true; cutting(0); customer('royal', [[0, 'idle', 'worried']], {gaze: [GUS_AT[0], 1.2, GUS_AT[2]]}); who('gus', GUS_AT, [[0, 'present', 'happy']], {gaze: 'cam'}); break; }
    case 'sell': {
      st.loc = 'gus'; st.dusk = true; cutting();
      customer('royal', [[0, 'idle', 'surprised'], [w('sell', 'heard') - 2, 'idle', 'happy']], {gaze: [GUS_AT[0], 1.2, GUS_AT[2]]});
      who('gus', GUS_AT, [[0, 'present', 'happy'], [w('sell', 'I') - 2, 'wink', 'wink']], {talk: true, gaze: HEAD});
      break;
    }
    case 'sign': {
      st.dusk = true; st.signPop = cl((lf - w('sign', 'One') + 4) / 8); st.clock = 18.2;
      sitLine(7, 0, [1, 3, 5]);
      who('gus', [-17.4, 0, 5.0], [[0, 'idle', 'happy'], [w('sign', 'hurry') - 6, 'wink', 'wink']], {gaze: 'cam'});
      break;
    }
  }
  autoGaze(P, []);
  return st;
}
export {GUS_SHOP, ROYAL};
