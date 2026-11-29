// 05_umbrellas staging (identity timeline). The downtown block dressed as Dry Creek: Eli's shop = the grocery front
// (x 0), Hatch's store = the HATS unit (x 6.85), bus stop at x -9.5, station sign at x 17.5, town sign at x -21.5.
import {TOTAL, shotAt, W, T, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {UmbrellaP} from '../../engine/kits/desert/props';
export {TOTAL, shotAt};

export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  umbrellas: UmbrellaP[]; heap: number; heapWhite: number; sign: number; week: number; thermo: number; weed: number; dust: number; sale: number; bucket: boolean; chair: boolean};

const w = (shot: string, word: string, n = 1) => n === 1 ? W(shot, word) : Math.round((T(shot, word, n) - SHOT_REAL[shot]) * 30);
function mv(lf: number, keys: [number, number, number][]): {p: V3; moving: boolean} {
  if (lf <= keys[0][0]) return {p: [keys[0][1], 0, keys[0][2]], moving: false};
  for (let i = 1; i < keys.length; i++) if (lf < keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1] = keys[i], u = (lf - a) / (b - a);
    return {p: [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], moving: !(x0 === x1 && z0 === z1)}; }
  const k = keys[keys.length - 1]; return {p: [k[1], 0, k[2]], moving: false};
}
function walker(who: PersonP['who'], lf: number, keys: [number, number, number][], still: [number, ActName, Expr?][], o: Partial<PersonP> = {}): PersonP {
  const m = mv(lf, keys);
  return m.moving ? {who, p: m.p, act: 'walk', expr: (o.expr ?? 'neutral') as Expr, ...o} : {who, p: m.p, ...seq(lf, still), ...o};
}
/** an umbrella held by a person standing at p (canopy above the head) */
const held = (p: V3, o: Partial<UmbrellaP> = {}, side = 1): UmbrellaP => ({p: [p[0] + 0.24 * side, 0.55, p[2] + 0.05], open: 1, white: 0, h: 1.0, ...o});
const ELI_SEAT: V3 = [1.75, 0, 5.15];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], U: UmbrellaP[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10.5, nStoryCars: 0,
    umbrellas: U, heap: 0, heapWhite: 0, sign: 1, week: 0, thermo: 2, weed: -1, dust: 0, sale: 0, bucket: false, chair: false};
  const eliSits = (white = 0, expr: Expr = 'smug') => { st.chair = true; P.push({who: 'youngman', p: ELI_SEAT, sit: true, act: 'think', expr}); U.push({p: [ELI_SEAT[0] + 0.32, 0.5, ELI_SEAT[2] - 0.1], open: 1, white, h: 1.05}); };
  switch (s.name) {
    case 'hook': {
      eliSits(0, 'smug');
      P.push({who: 'man', p: [-1.4, 0, 6.3], ...seq(lf, [[0, 'shrug', 'grin'], [40, 'point', 'grin']]), talk: true, gaze: ELI_SEAT});
      P.push({who: 'shopper2', p: [3.8, 0, 6.5], ...seq(lf, [[0, 'cross', 'grin']]), talk: lf > 30, gaze: ELI_SEAT});
      P.push({who: 'oldman', p: [-0.4, 0, 7.2], ...seq(lf, [[0, 'bounce', 'grin']]), gaze: ELI_SEAT});
      break;
    }
    case 'dry': {
      st.weed = lf / 30; st.dust = cl((lf - w('dry', 'dead')) / 12);
      break;
    }
    case 'lastrain': break;
    case 'sign': {
      st.sign = cl((lf - w('sign', "Eli's") + 3) / 8);
      P.push({who: 'youngman', p: [0.0, 0, 5.0], ...seq(lf, [[0, 'point', 'happy'], [w('sign', "Eli's"), 'present', 'proud']]), pointUp: true, gaze: 'cam'});
      break;
    }
    case 'laugh': {
      P.push({who: 'grocer1', p: [6.4, 0, 5.6], ...seq(lf, [[0, 'point', 'grin']]), talk: true, gaze: [0, 1, 5]});
      P.push({who: 'man', p: [4.7, 0, 6.2], ...seq(lf, [[0, 'flex', 'grin']]), talk: true, gaze: [0, 1, 5]});
      P.push({who: 'baker', p: [8.2, 0, 6.0], ...seq(lf, [[0, 'shrug', 'grin']]), gaze: [0, 1, 5]});
      P.push({who: 'paperboy', p: [5.6, 0, 7.0], ...seq(lf, [[0, 'bounce', 'grin']]), gaze: [0, 1, 5]});
      break;
    }
    case 'sheriff': {
      P.push({who: 'rancher', p: [1.4, 0, 6.4], ...seq(lf, [[0, 'cross', 'smug'], [w('sheriff', 'dust') - 8, 'point', 'smirk']]), talk: lf > w('sheriff', 'son') - 2 && lf < w('sheriff', 'dust') + 10, gaze: [0, 1, 5.2]});
      P.push({who: 'youngman', p: [0.0, 0, 5.2], ...seq(lf, [[0, 'idle', 'neutral']]), gaze: [1.4, 1, 6.4]});
      break;
    }
    case 'weeks': {
      st.week = lf < w('weeks', 'Week', 2) ? 1 : 2;
      P.push({who: 'youngman', p: [0.3, 0, 5.0], ...seq(lf, [[0, 'idle', 'neutral'], [w('weeks', 'Week', 2), 'slump', 'tired']]), gaze: 'cam'});
      break;
    }
    case 'noon': {
      st.clock = 12.0 + Math.min(0.02, lf * 0.0003);
      eliSits(0, 'happy');
      break;
    }
    case 'faint': {
      st.thermo = lf >= w('faint', '112') - 2 ? 3 : 2;
      const sit = lf >= w('faint', 'stop') + 6;
      P.push({who: 'woman', p: sit ? [-9.5, 0, 7.62] : [-9.2, 0, 7.0], sit, ...seq(lf, [[0, 'tired', 'tired'], [w('faint', 'stop') + 6, 'slump', 'closed']]), sweat: true});
      break;
    }
    case 'shade': {
      const o = w('shade', 'opens');
      P.push({who: 'woman', p: [-9.5, 0, 7.62], sit: true, ...seq(lf, [[0, 'slump', 'closed'], [o + 14, 'idle', 'surprised']]), sweat: lf < o + 10, gaze: [-8.7, 1, 7.0]});
      const e = walker('youngman', lf, [[0, -7.6, 6.3], [o - 4, -8.7, 7.0]], [[0, 'present', 'happy']], {expr: 'happy'}); P.push(e);
      U.push({p: [-9.2, 0.8, 7.35], open: cl((lf - o) / 8), white: 0, h: 1.0, tilt: -0.25});
      break;
    }
    case 'buys': {
      const nf = w('buys', 'Not');
      if (lf < nf - 5) {
        P.push({who: 'woman', p: [0.75, 0, 5.4], ...seq(lf, [[0, 'present', 'happy']]), gaze: [-0.2, 1, 5.1]});
        P.push({who: 'youngman', p: [-0.2, 0, 5.1], ...seq(lf, [[0, 'idle', 'surprised']]), gaze: [0.75, 1, 5.4]});
      } else {
        const m = mv(lf - nf + 5, [[0, 1.2, 6.2], [90, 5.6, 6.4]]);
        P.push({who: 'woman', p: m.p, act: m.moving ? 'walk' : 'idle', expr: 'happy'}); U.push(held(m.p, {white: 0}));
        P.push({who: 'shopper', p: [6.2, 0, 5.4], act: 'idle', expr: 'sad', sweat: true, gaze: m.p});
      }
      break;
    }
    case 'grow': {
      const a = w('grow', 'sister'), b = w('grow', 'mailman'), c = w('grow', 'church');
      const who: [PersonP['who'], V3, number][] = [['shopper', [-1.2, 0, 6.2], a], ['cop', [0.4, 0, 6.6], b],
        ['preacher', [2.2, 0, 6.0], c], ['youngwoman', [3.2, 0, 6.7], c + 3], ['grandma', [-2.4, 0, 6.9], c + 5], ['nurse', [1.2, 0, 7.4], c + 7], ['teacher', [-0.4, 0, 7.6], c + 9], ['kid', [2.6, 0, 7.6], c + 11]];
      for (const [wh, p, t] of who) { if (lf < t - 6) continue; P.push({who: wh, p, ...seq(lf - t, [[0, 'idle', 'happy'], [6, 'cheer', 'grin']])}); if (lf >= t) U.push(held(p, {open: 0.35 + 0.65 * cl((lf - t) / 3)})); }
      break;
    }
    case 'hatch': {
      st.heap = cl((lf - w('hatch', 'orders') + 2) / 10); st.sale = cl((lf - w('hatch', 'Half') + 2) / 8);
      P.push({who: 'grocer1', p: [6.0, 0, 5.4], ...seq(lf, [[0, 'cross', 'smug'], [w('hatch', 'orders') - 4, 'present', 'grin'], [w('hatch', 'Half') - 2, 'point', 'grin']]), gaze: 'cam'});
      break;
    }
    case 'paint': {
      st.bucket = true;
      P.push({who: 'youngman', p: [-0.4, 0, 5.4], ...seq(lf, [[0, 'idle', 'neutral'], [w('paint', 'paints') - 4, 'point', 'happy']]), gaze: [0.2, 0.9, 5.6]});
      U.push({p: [0.25, 0.0, 5.65], open: 1, white: cl((lf - w('paint', 'paints') + 2) / 24), h: 0.9, tilt: 0.25});
      break;
    }
    case 'compare': {
      const pa: V3 = [-1.0, 0, 6.2], pb: V3 = [1.0, 0, 6.2];
      P.push({who: 'man', p: pa, ...seq(lf, [[0, 'tired', 'tired']]), sweat: true}); U.push(held(pa, {white: 0}));
      P.push({who: 'youngwoman', p: pb, ...seq(lf, [[0, 'idle', 'happy'], [w('compare', 'bounce'), 'proud', 'grin']])}); U.push(held(pb, {white: 1}));
      break;
    }
    case 'friday': {
      const ppl: [PersonP['who'], number, number, number][] = [['woman', -9, 6.4, 1], ['shopper', 9, 6.9, -1], ['cop', -6, 7.4, 1], ['grandma', 7, 6.2, -1], ['man', -12, 6.9, 1], ['baker', 12, 7.4, -1], ['teacher', -3, 7.0, 1], ['kid', 4, 7.6, -1]];
      for (const [wh, x0, z, d] of ppl) { const x = x0 + d * lf * 0.045; const p: V3 = [x, 0, z]; P.push({who: wh, p, act: 'walk', expr: 'happy', view: 'side', dir: d as 1 | -1}); U.push(held(p, {white: 1})); }
      break;
    }
    case 'stuck': {
      st.heap = 1;
      P.push({who: 'grocer1', p: [6.0, 0, 5.4], ...seq(lf, [[0, 'slump', 'sad']])});
      break;
    }
    case 'storm': {
      st.heap = 1; st.clock = 23.2;
      const th = w('storm', 'thunder');
      P.push({who: 'grocer1', p: [6.0, 0, 5.4], ...seq(lf, [[0, 'slump', 'sad'], [th + 4, 'cheer', 'grin']]), gaze: 'cam'});
      break;
    }
    case 'eleven': {
      st.heap = 0.999; st.heapWhite = 0; st.clock = 23.4;
      P.push({who: 'grocer1', p: [6.0, 0, 5.4], ...seq(lf, [[0, 'idle', 'shock']]), gaze: [7.5, 1, 7]});
      P.push({who: 'man', p: [5.1, 0, 6.4], ...seq(lf, [[0, 'shrug', 'tired']]), sweat: true});
      break;
    }
    case 'end': {
      eliSits(1, 'smug');
      P.push({who: 'woman', p: [-1.6, 0, 6.6], act: 'idle', expr: 'happy'}); U.push(held([-1.6, 0, 6.6], {white: 1}));
      P.push({who: 'grocer1', p: [6.2, 0, 5.4], act: 'slump', expr: 'sad'});
      break;
    }
  }
  autoGaze(P, []);
  return st;
}
