// 10_sign staging (identity timeline). Maple Falls = the downtown block: Leo's = BAKERY unit (x -9.6..-4.1, door x -7.35),
// Grant's = the grocery front (x 0), Hollis = HATS unit (x 6.85); facades at z 4.12, sidewalk z 4.3-8.3. Leo's interior = the grocery
// interior (checkout counter x -2.4, z 1.6, top 1.02). The newsroom = kits/sign NEWSROOM (0, 0, -250).
import {TOTAL, shotAt, W, T, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {NEWSROOM} from '../../engine/kits/sign/props';
export {TOTAL, shotAt};

export type Loc = 'street' | 'store' | 'news';
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: Loc; leoSign: number; grantPro: number; banner: number; winter: boolean; ladder: V3 | null; cups: number; bags: V3[]; page: {p: V3; r?: V3; s?: number; k?: number} | null;
  flash: number; keys: V3[]; dusk: boolean; morning: boolean};

const w = (shot: string, word: string, n = 1) => n === 1 ? W(shot, word) : Math.round((T(shot, word, n) - SHOT_REAL[shot]) * 30);
function mv(lf: number, keys: [number, number, number][]): {p: V3; moving: boolean; dir: 1 | -1} {
  if (lf <= keys[0][0]) return {p: [keys[0][1], 0, keys[0][2]], moving: false, dir: 1};
  for (let i = 1; i < keys.length; i++) if (lf < keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1] = keys[i], u = (lf - a) / (b - a);
    return {p: [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], moving: !(x0 === x1 && z0 === z1), dir: x1 >= x0 ? 1 : -1}; }
  const k = keys[keys.length - 1]; return {p: [k[1], 0, k[2]], moving: false, dir: 1};
}

// marks
export const LEO_DOOR: V3 = [-7.35, 0, 5.0];
export const LEO_SIGN: V3 = [-6.85, 3.62, 4.34];
export const GRANT_SIGN: V3 = [0, 3.7, 4.32];
export const HOLLIS_SIGN: V3 = [6.85, 3.62, 4.34];
export const BANNER: V3 = [0, 5.9, 4.4];
export const LEO_IN: V3 = [-2.4, 0, 0.85];
export const COUNTER_TOP: V3 = [-2.4, 1.02, 1.55];
export const CUST: V3[] = [[-2.9, 0, 2.55], [-2.0, 0, 2.75], [-1.2, 0, 2.5]];
export const NEWS_DESK: V3 = [NEWSROOM[0] + 1.8, 0, NEWSROOM[2] - 1.6];
const hand = (p: V3, dx = 0.22, y = 0.5): V3 => [p[0] + dx, y, p[2] + 0.18];
const LAUGHERS: [PersonP['who'], number, number][] = [['woman', -9.6, 6.6], ['man', -8.4, 7.2], ['oldman', -6.0, 7.0], ['shopper2', -4.8, 6.5], ['kid', -7.2, 7.6], ['grandma', -10.6, 7.4]];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 12.0, nStoryCars: 0,
    loc: 'street', leoSign: 1, grantPro: 0, banner: 0, winter: false, ladder: null, cups: 0, bags: [], page: null, flash: 0, keys: [], dusk: false, morning: false};
  const who = (w0: PersonP['who'], p: V3, still: [number, ActName, Expr?][], o: Partial<PersonP> = {}) => P.push({who: w0, p, ...seq(lf, still), ...o});
  const laughers = (n = 6, a: ActName = 'point') => LAUGHERS.slice(0, n).forEach(([wh, x, z], i) => who(wh, [x, 0, z], [[0, 'idle', 'surprised'], [4 + i * 3, i % 2 ? 'cheer' : a, 'grin']], {gaze: LEO_SIGN, talk: i % 3 === 0}));
  const winterScene = () => { st.winter = true; st.dusk = true; st.banner = 1; st.leoSign = 0; st.clock = 17.5; };
  switch (s.name) {
    case 'hook': { laughers(6); who('leo', [-7.0, 0, 5.2], [[0, 'idle', 'happy'], [30, 'shrug', 'smirk']], {gaze: 'cam'}); break; }
    case 'hook2': {
      winterScene(); st.banner = 1;
      who('leo', [-0.6, 0, 5.6], [[0, 'present', 'happy'], [w('hook2', 'owned') - 4, 'proud', 'proud']], {gaze: 'cam'});
      st.keys = [hand([-0.6, 0, 5.6], 0.22, 0.62)];
      break;
    }
    case 'town': {
      st.morning = true; st.leoSign = 0; st.clock = 8.0;
      const a = mv(lf, [[0, 6, 7.0], [75, 2.5, 7.0]]); P.push({who: 'paperboy', p: a.p, act: 'walk', expr: 'happy', view: 'side', dir: -1});
      who('grocer1', [3.2, 0, 5.0], [[0, 'idle', 'happy']]);
      break;
    }
    case 'three': {
      st.morning = true; st.leoSign = 0; st.clock = 8.3;
      who('grant', [1.0, 0, 5.2], [[0, 'cross', 'smug']], {gaze: [-6.85, 1, 5]});
      who('grocer2', [6.6, 0, 5.1], [[0, 'idle', 'neutral']]);
      who('leo', [-7.0, 0, 5.1], [[0, 'idle', 'neutral'], [w('three', 'smallest') - 4, 'shrug', 'tired']], {gaze: 'cam'});
      break;
    }
    case 'morning': {
      st.morning = true; st.clock = 8.6; st.ladder = [-5.6, 0, 4.55];
      const sg = w('morning', 'sign');
      st.leoSign = cl((lf - sg + 3) / 8);
      who('leo', [-6.3, 0, 5.3], [[0, 'idle', 'happy'], [sg - 10, 'point', 'grin'], [sg + 4, 'proud', 'proud']], {pointUp: true, gaze: lf < sg + 4 ? LEO_SIGN : 'cam'});
      break;
    }
    case 'sign': { st.morning = true; st.ladder = [-5.6, 0, 4.55]; break; }
    case 'noon': { laughers(6); break; }
    case 'teacher': case 'wife': case 'preacher': {
      st.loc = 'store';
      const lineup: [PersonP['who'], string][] = [['teacher', 'teacher'], ['mayorwife', 'wife'], ['preacher', 'preacher']];
      const idx = lineup.findIndex(([, n]) => n === s.name);
      who('leo', LEO_IN, [[0, 'idle', 'happy']], {gaze: CUST[idx]});
      lineup.slice(0, idx + 1).forEach(([wh], i) => who(wh, CUST[i], [[0, i === idx ? 'point' : 'cross', i === idx ? 'angry' : 'smirk']], {talk: i === idx, gaze: LEO_IN}));
      break;
    }
    case 'leo': {
      st.loc = 'store';
      who('leo', LEO_IN, [[0, 'idle', 'happy'], [w('leo', 'thanked') - 4, 'present', 'grin']], {talk: lf > w('leo', 'thanked') - 2, gaze: lf % 40 < 20 ? CUST[0] : CUST[2]});
      (['teacher', 'mayorwife', 'preacher'] as PersonP['who'][]).forEach((wh, i) => who(wh, CUST[i], [[0, 'cross', 'surprised']], {gaze: LEO_IN}));
      break;
    }
    case 'coffee': {
      st.loc = 'store'; const cf = w('coffee', 'coffee');
      st.cups = Math.min(3, Math.max(0, Math.floor((lf - cf + 12) / 6)));
      who('leo', LEO_IN, [[0, 'idle', 'smug'], [w('coffee', 'since') - 4, 'present', 'grin']], {talk: lf > w('coffee', 'since') - 2, gaze: CUST[1]});
      (['teacher', 'mayorwife', 'preacher'] as PersonP['who'][]).forEach((wh, i) => who(wh, CUST[i], [[0, 'cross', 'neutral'], [cf + 4 + i * 2, 'idle', 'surprised']], {gaze: LEO_IN}));
      break;
    }
    case 'did': {
      st.loc = 'store'; st.cups = 3;
      who('leo', LEO_IN, [[0, 'proud', 'grin']], {gaze: 'cam'});
      (['teacher', 'mayorwife', 'preacher'] as PersonP['who'][]).forEach((wh, i) => { who(wh, CUST[i], [[0, 'cheer', 'grin']], {gaze: LEO_IN}); st.bags.push(hand(CUST[i], i % 2 ? -0.24 : 0.24, 0.32)); });
      break;
    }
    case 'paper': {
      st.loc = 'news'; const ph = w('paper', 'photo');
      st.flash = lf >= ph - 2 && lf < ph + 5 ? 1 - (lf - ph + 2) / 7 : 0;
      who('reporter', [NEWS_DESK[0] - 0.9, 0, NEWS_DESK[2] + 0.9], [[0, 'present', 'grin'], [ph, 'proud', 'grin']], {gaze: 'cam'});
      who('oldman', [NEWS_DESK[0] + 0.6, 0, NEWS_DESK[2] - 0.75], [[0, 'idle', 'happy'], [ph + 4, 'cheer', 'grin']], {gaze: [NEWS_DESK[0] - 0.9, 1, NEWS_DESK[2] + 0.9]});
      st.page = {p: [NEWS_DESK[0] - 0.62, 0.78, NEWS_DESK[2] + 1.12], k: 1, s: 0.9};
      break;
    }
    case 'cars': {
      const cols = ['#2f4f6a', '#7a2f2a', '#3f6a4a', '#c9a24a'];
      cols.forEach((c, i) => { const arrive = 8 + i * 16, park = -12.5 - i * 5.5, x = park - 16 * Math.max(0, 1 - (lf - arrive) / 24); if (lf > arrive - 24) st.cars.push({p: [x, 0, 9.35], ry: 0, col: c, spin: lf * 0.2}); });
      const ppl: [PersonP['who'], number][] = [['youngwoman', -13.4], ['shopper', -14.6], ['man', -15.8]];
      ppl.forEach(([wh, x0], i) => { const m = mv(lf - 30 - i * 10, [[0, x0, 6.6], [40, -8.8 + i * 1.0, 5.4 + i * 0.55]]); P.push(m.moving ? {who: wh, p: m.p, act: 'walk', expr: 'grin', view: 'side', dir: m.dir} : {who: wh, p: m.p, act: 'point', expr: 'grin', gaze: LEO_SIGN}); });
      break;
    }
    case 'bags': {
      const ppl: [PersonP['who'], number, number][] = [['youngwoman', -7.2, 5.3], ['shopper', -7.0, 6.0], ['man', -7.4, 6.7], ['woman', -6.8, 7.2]];
      ppl.forEach(([wh, x0, z], i) => { const d = i % 2 ? 1 : 1, x = x0 + 0.4 * i + d * Math.max(0, lf - i * 6) * (0.03 + i * 0.004); P.push({who: wh, p: [x, 0, z], act: 'walk', expr: 'happy', view: 'side', dir: d as 1 | -1}); st.bags.push(hand([x, 0, z], d * 0.2, 0.3)); });
      break;
    }
    case 'rival': {
      const pe = w('rival', 'perfect');
      st.grantPro = cl((lf - pe + 3) / 8); st.ladder = [1.6, 0, 4.55];
      who('grant', [-1.4, 0, 5.6], [[0, 'point', 'smug'], [pe + 6, 'proud', 'smug']], {gaze: lf < pe ? [1.6, 1, 5.3] : GRANT_SIGN});
      who('painter', [1.6, 0, 5.3], [[0, 'idle', 'neutral'], [w('rival', 'painter'), 'point', 'happy']], {pointUp: true, gaze: GRANT_SIGN});
      break;
    }
    case 'nobody': {
      st.grantPro = 1;
      who('grant', [0.3, 0, 5.4], [[0, 'idle', 'neutral'], [16, 'slump', 'sad']], {gaze: [-7, 1, 6.5]});
      const q: [PersonP['who'], number, number][] = [['youngwoman', -7.6, 5.6], ['man', -8.6, 6.0], ['woman', -9.6, 6.3], ['oldman', -10.6, 6.6], ['shopper2', -11.6, 6.9]];
      q.forEach(([wh, x, z]) => who(wh, [x, 0, z], [[0, 'idle', 'happy']], {gaze: LEO_DOOR}));
      break;
    }
    case 'xmas': {
      winterScene(); st.banner = 0; st.leoSign = 1; st.grantPro = 1;
      const bo = w('xmas', 'bought');
      who('leo', [-2.0, 0, 5.6], [[0, 'idle', 'happy'], [bo, 'cheer', 'grin']], {gaze: lf < bo ? [0.2, 1, 5.6] : 'cam'});
      who('grant', [0.2, 0, 5.6], [[0, 'present', 'sad']], {gaze: [-2.0, 1, 5.6]});
      who('grocer2', [1.5, 0, 5.9], [[0, 'present', 'tired']], {gaze: [-2.0, 1, 5.6]});
      if (lf > bo - 4) st.keys = [hand([-2.0, 0, 5.6], 0.22, 0.62)]; else st.keys = [hand([0.2, 0, 5.6], -0.22, 0.6), hand([1.5, 0, 5.9], -0.22, 0.6)];
      break;
    }
    case 'final': { winterScene(); st.banner = 0; st.leoSign = 1; st.grantPro = 1; break; }
    case 'end': {
      winterScene(); st.banner = cl((lf + 2) / 8);
      who('leo', [-0.6, 0, 5.6], [[0, 'present', 'happy'], [w('end', 'better') - 2, 'wink', 'wink']], {gaze: 'cam'});
      LAUGHERS.slice(0, 4).forEach(([wh, x, z], i) => who(wh, [x + 11.0, 0, z + 1.5], [[0, 'idle', 'surprised'], [10 + i * 2, i % 2 ? 'cheer' : 'point', 'grin']], {gaze: BANNER}));
      break;
    }
  }
  autoGaze(P, []);
  return st;
}
