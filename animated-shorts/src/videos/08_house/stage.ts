// 08_house staging (identity timeline). Places: the yard of the $1 house (kits/house YARD 0,0,-150), the rooms (stairs 40, attic 80,
// bedroom 120, basement 160 - all at z -150), and the downtown block (Main Street of Pinecrest: grocery front x 0, bank x 22.4, city hall x 39).
import {TOTAL, shotAt, W, T, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {BED_P, BRICK_P, TABLE_P, ATTIC_BUCKET, type SkyKind} from '../../engine/kits/house/props';
export {TOTAL, shotAt};

export type Loc = 'yard' | 'town' | 'stairs' | 'attic' | 'bedroom' | 'basement';
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: Loc; sky: SkyKind; sold: number; fixedHouse: boolean; lit: boolean; bang: number; podium: boolean; stairsFixed: boolean; shake: number; rattle: number; brick: number;
  box: {p: V3; open: number; k: number} | null; deed: {p: V3; r?: V3; s?: number; k?: number} | null; map: {k: number; stamp: number} | null;
  candle: V3 | null; hammer: {p: V3; swing: number} | null; coins: number; chair: boolean; bets: boolean; cityHall: boolean; dollar: {p: V3; k: number} | null};

const w = (shot: string, word: string, n = 1) => n === 1 ? W(shot, word) : Math.round((T(shot, word, n) - SHOT_REAL[shot]) * 30);
function mv(lf: number, keys: [number, number, number][]): {p: V3; moving: boolean; dir: 1 | -1} {
  if (lf <= keys[0][0]) return {p: [keys[0][1], 0, keys[0][2]], moving: false, dir: 1};
  for (let i = 1; i < keys.length; i++) if (lf < keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1] = keys[i], u = (lf - a) / (b - a);
    return {p: [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], moving: !(x0 === x1 && z0 === z1), dir: x1 >= x0 ? 1 : -1}; }
  const k = keys[keys.length - 1]; return {p: [k[1], 0, k[2]], moving: false, dir: 1};
}
const ease = (u: number) => { u = cl(u); return u * u * (3 - 2 * u); };

// marks
export const AUCT: V3 = [-1.2, 0, -147.15];
export const PODIUM: V3 = [-1.2, 0, -146.55];
export const WALTER_YARD: V3 = [0.9, 0, -146.6];
export const CROWD: [PersonP['who'], number, number][] = [['woman', -2.7, -143.3], ['man', -1.5, -142.8], ['grandma', -0.3, -143.4], ['oldman', 0.9, -142.8], ['shopper', 2.1, -143.3], ['teacher', -3.8, -142.7]];
export const BED_SIT: V3 = [BED_P[0], 0, BED_P[2] + 1.2];
export const W_WALL: V3 = [BRICK_P[0] - 0.6, 0, BRICK_P[2] + 0.7];
export const W_TABLE: V3 = [TABLE_P[0] + 0.1, 0, TABLE_P[2] + 0.75];
export const MAP_P: V3 = [TABLE_P[0], 0.745, TABLE_P[2]];
export const BANKER: V3 = [22.4, 0, 5.1];
export const MAYOR: V3 = [39.0, 0, 5.1];
const HOLD = (p: V3, dx = 0.2, y = 0.62): V3 => [p[0] + dx, y, p[2] + 0.22];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10.0, nStoryCars: 0,
    loc: 'yard', sky: 'grey', sold: 0, fixedHouse: false, lit: false, bang: 0, podium: false, stairsFixed: false, shake: 0, rattle: 0, brick: 0,
    box: null, deed: null, map: null, candle: null, hammer: null, coins: 0, chair: false, bets: false, cityHall: false, dollar: null};
  const walter = (p: V3, still: [number, ActName, Expr?][], o: Partial<PersonP> = {}) => P.push({who: 'walter', p, ...seq(lf, still), ...o});
  switch (s.name) {
    case 'hook': {
      st.podium = true; st.sold = cl((lf - w('hook', 'dollar') + 2) / 6);
      walter(WALTER_YARD, [[0, 'present', 'grin'], [w('hook', 'dollar'), 'proud', 'proud']], {gaze: lf < w('hook', 'dollar') ? AUCT : 'cam'});
      P.push({who: 'auct', p: AUCT, ...seq(lf, [[0, 'idle', 'surprised'], [w('hook', 'one') - 4, 'shrug', 'smirk']]), gaze: WALTER_YARD});
      st.dollar = {p: [WALTER_YARD[0] - 0.55, 0.66, WALTER_YARD[2] - 0.1], k: lf < w('hook', 'dollar') + 4 ? 1 : 0};
      break;
    }
    case 'laugh': {
      st.loc = 'town'; st.sky = 'day';
      const ppl: [PersonP['who'], number, number, ActName][] = [['woman', -2.2, 6.0, 'cheer'], ['man', -0.9, 6.5, 'point'], ['shopper2', 0.5, 6.1, 'cheer'], ['oldman', 1.8, 6.6, 'shrug'], ['grocer1', 3.0, 5.9, 'point'], ['kid', -1.6, 7.2, 'bounce']];
      ppl.forEach(([wh, x, z, a], i) => P.push({who: wh, p: [x, 0, z], ...seq(lf + i * 3, [[0, 'idle', 'happy'], [6, a, 'grin']]), talk: i % 2 === 0, gaze: 'cam'}));
      break;
    }
    case 'town': {
      st.loc = 'town'; st.sky = 'day';
      P.push({who: 'paperboy', p: [-3.0, 0, 6.2], ...seq(lf, [[0, 'point', 'happy']]), talk: true});
      const a = mv(lf, [[0, -9, 6.9], [60, -5.5, 6.9]]); P.push({who: 'woman', p: a.p, act: 'walk', expr: 'happy', view: 'side', dir: 1});
      const b = mv(lf, [[0, 8, 7.4], [60, 4.6, 7.4]]); P.push({who: 'man', p: b.p, act: 'walk', expr: 'neutral', view: 'side', dir: -1});
      break;
    }
    case 'roof': { st.loc = 'attic'; break; }
    case 'stairs': { st.loc = 'stairs'; st.shake = 1 + lf / 10; break; }
    case 'cursed': {
      st.sky = 'grey';
      P.push({who: 'grandma', p: [-1.6, 0, -143.0], ...seq(lf, [[0, 'idle', 'worried'], [w('cursed', 'swore') - 4, 'point', 'worried']]), gaze: [0, 3, -150]});
      P.push({who: 'oldman', p: [-0.4, 0, -142.7], ...seq(lf, [[0, 'cross', 'worried'], [w('cursed', 'cursed'), 'idle', 'shock']]), talk: lf > w('cursed', 'everyone') && lf < w('cursed', 'cursed'), gaze: [-1.6, 1, -143]});
      P.push({who: 'kid', p: [0.8, 0, -143.1], ...seq(lf, [[0, 'idle', 'surprised'], [w('cursed', 'cursed'), 'tired', 'shock']]), gaze: [0, 3, -150]});
      break;
    }
    case 'auction': {
      st.podium = true;
      const nb = w('auction', 'nobody');
      P.push({who: 'auct', p: AUCT, ...seq(lf, [[0, 'present', 'happy'], [nb, 'shrug', 'worried']]), talk: lf < nb, gaze: [0, 1, -144]});
      CROWD.forEach(([wh, x, z], i) => P.push({who: wh, p: [x, 0, z], ...seq(lf + i * 2, [[0, 'idle', 'neutral'], [nb, 'cross', 'smirk']]), gaze: AUCT}));
      break;
    }
    case 'sold': {
      st.podium = true; const so = w('sold', 'Sold'), wa = w('sold', 'Walter'), br = w('sold', 'broke');
      st.bang = lf < so + 2 ? cl((lf - so + 6) / 6) : 0; st.sold = cl((lf - w('sold', 'dollar') + 2) / 6);
      P.push({who: 'auct', p: AUCT, ...seq(lf, [[0, 'point', 'grin']]), gaze: WALTER_YARD});
      walter(WALTER_YARD, [[0, 'point', 'happy'], [wa, 'present', 'grin'], [br, 'shrug', 'smirk']], {pointUp: lf < wa, gaze: lf < br ? AUCT : 'cam'});
      CROWD.slice(0, 4).forEach(([wh, x, z], i) => P.push({who: wh, p: [x, 0, z], ...seq(lf + i * 2, [[0, 'idle', 'surprised'], [wa + 6, 'shrug', 'grin']]), gaze: WALTER_YARD}));
      break;
    }
    case 'bets': {
      st.loc = 'town'; st.sky = 'day'; st.bets = true;
      const wk = w('bets', 'week');
      P.push({who: 'man', p: [-1.2, 0, 6.0], ...seq(lf, [[0, 'present', 'grin'], [wk - 6, 'point', 'grin']]), talk: true, gaze: [-2.1, 1.1, 5.6]});
      P.push({who: 'woman', p: [-3.1, 0, 6.2], ...seq(lf, [[0, 'idle', 'smirk'], [24, 'present', 'grin']]), gaze: [-2.1, 1.1, 5.6]});
      P.push({who: 'grocer1', p: [0.1, 0, 6.6], ...seq(lf, [[0, 'cross', 'smug']]), gaze: [-2.1, 1.1, 5.6]});
      P.push({who: 'shopper2', p: [-2.3, 0, 7.1], ...seq(lf, [[0, 'bounce', 'grin']]), gaze: [-1.2, 1, 6]});
      break;
    }
    case 'night1': {
      st.loc = 'bedroom'; st.sky = 'night';
      walter(BED_SIT, [[0, 'tired', 'closed'], [w('night1', 'creaked') - 2, 'idle', 'shock']], {sit: true, gaze: lf > w('night1', 'creaked') ? 'cam' : undefined});
      break;
    }
    case 'night2': { st.loc = 'basement'; st.sky = 'night'; st.rattle = cl((lf - w('night2', 'pipes') + 4) / 6); break; }
    case 'night3': {
      st.loc = 'basement'; st.sky = 'night';
      const m = mv(lf, [[0, 157.8, -148.6], [12, 158.1, -150.0], [24, 158.2, -151.9], [40, W_WALL[0] - 0.4, W_WALL[2] + 0.1]]);
      P.push(m.moving ? {who: 'walter', p: m.p, act: 'walk', expr: 'worried', view: 'side', dir: m.dir} : {who: 'walter', p: m.p, ...seq(lf - 40, [[0, 'idle', 'worried'], [8, 'point', 'surprised']]), gaze: BRICK_P});
      st.candle = HOLD(m.p, 0.22, 0.6);
      break;
    }
    case 'brick': {
      st.loc = 'basement'; st.sky = 'night';
      const lo = w('brick', 'loose'), wa = w('brick', 'wall');
      st.brick = cl((lf - lo + 2) / Math.max(1, wa - lo + 14));
      walter(W_WALL, [[0, 'pull', 'surprised'], [wa + 10, 'idle', 'shock']], {gaze: BRICK_P});
      st.candle = [W_WALL[0] - 0.55, 0.62, W_WALL[2] - 0.35];
      break;
    }
    case 'box': {
      st.loc = 'basement'; st.sky = 'night'; st.brick = 1;
      const bx = w('box', 'box');
      walter(W_WALL, [[0, 'present', 'surprised'], [bx, 'present', 'shock']], {gaze: [W_WALL[0] + 0.2, 0.7, W_WALL[2] + 0.25]});
      const u = ease((lf - w('box', 'rusty') + 6) / 14);
      st.box = {p: [BRICK_P[0] + (W_WALL[0] + 0.2 - BRICK_P[0]) * u, BRICK_P[1] - 0.08 + (0.58 - BRICK_P[1] + 0.08) * u, BRICK_P[2] + 0.1 + (W_WALL[2] + 0.25 - BRICK_P[2] - 0.1) * u], open: 0, k: cl((lf - w('box', 'rusty') + 8) / 4)};
      st.candle = [W_WALL[0] - 0.55, 0.62, W_WALL[2] - 0.35];
      break;
    }
    case 'deeds': {
      st.loc = 'basement'; st.sky = 'night'; st.brick = 1;
      const ins = w('deeds', 'Inside'), de = w('deeds', 'Deeds');
      st.box = {p: [TABLE_P[0] + 0.45, 0.745, TABLE_P[2] + 0.1], open: cl((lf - ins) / 10), k: 1};
      walter(W_TABLE, [[0, 'present', 'surprised'], [de - 4, 'present', 'shock']], {gaze: lf < de ? [TABLE_P[0] + 0.45, 0.8, TABLE_P[2] + 0.1] : 'cam'});
      if (lf >= de - 6) st.deed = {p: [W_TABLE[0] + 0.05, 0.78, W_TABLE[2] + 0.24], k: cl((lf - de + 6) / 6), s: 0.8};
      st.candle = [TABLE_P[0] - 0.55, 0.745, TABLE_P[2] + 0.15];
      break;
    }
    case 'map': {
      st.loc = 'basement'; st.sky = 'night'; st.brick = 1;
      const bo = w('map', 'bought'), so = w('map', 'soul');
      st.map = {k: cl((lf - bo) / Math.max(1, so - bo)), stamp: 0};
      st.box = {p: [TABLE_P[0] + 0.62, 0.745, TABLE_P[2] - 0.3], open: 1, k: 1};
      walter(W_TABLE, [[0, 'think', 'surprised'], [w('map', 'Main') - 4, 'point', 'shock']], {gaze: MAP_P});
      st.candle = [TABLE_P[0] - 0.6, 0.745, TABLE_P[2] - 0.3];
      break;
    }
    case 'valid': {
      st.loc = 'basement'; st.sky = 'night'; st.brick = 1;
      const hs = w('valid', 'house'), wa = w('valid', 'Walter');
      st.map = {k: 1, stamp: cl((lf - hs + 2) / 6)};
      st.box = {p: [TABLE_P[0] + 0.62, 0.745, TABLE_P[2] - 0.3], open: 1, k: 1};
      walter(W_TABLE, [[0, 'think', 'neutral'], [hs - 6, 'idle', 'surprised'], [wa - 2, 'cheer', 'grin']], {gaze: lf < wa - 2 ? MAP_P : 'cam'});
      st.candle = [TABLE_P[0] - 0.6, 0.745, TABLE_P[2] - 0.3];
      break;
    }
    case 'bank': {
      st.loc = 'town'; st.sky = 'day';
      P.push({who: 'banker', p: BANKER, ...seq(lf, [[0, 'present', 'fake'], [w('bank', 'lots') - 4, 'point', 'grin']]), talk: true, gaze: 'cam'});
      P.push({who: 'banker2', p: [BANKER[0] + 1.1, 0, BANKER[2] + 0.3], ...seq(lf, [[0, 'present', 'fake']]), gaze: 'cam'});
      break;
    }
    case 'mayor': {
      st.loc = 'town'; st.sky = 'day'; st.cityHall = true;
      P.push({who: 'mayor', p: MAYOR, ...seq(lf, [[0, 'present', 'fake'], [w('mayor', 'lots') - 4, 'proud', 'smug']]), talk: true, gaze: 'cam'});
      break;
    }
    case 'rent': {
      st.sky = 'gold'; st.sold = 1; st.chair = true;
      const pa = w('rent', 'paid');
      walter([WALTER_YARD[0], 0, WALTER_YARD[2]], [[0, 'idle', 'smug'], [pa, 'present', 'grin']], {gaze: [WALTER_YARD[0] - 1.0, 1, WALTER_YARD[2] + 1.1]});
      const line: [PersonP['who'], number, number][] = [['woman', -0.15, -145.5], ['man', -0.4, -144.4], ['grocer1', -0.2, -143.3]];
      line.forEach(([wh, x, z], i) => P.push({who: wh, p: [x, 0, z], ...seq(lf + i * 4, [[0, 'idle', 'tired'], [pa - 4, i === 0 ? 'present' : 'idle', 'sad']]), gaze: WALTER_YARD}));
      st.coins = Math.min(40, Math.round(cl((lf - pa + 6) / 30) * 40) + 6);
      break;
    }
    case 'never': {
      st.sky = 'gold'; st.sold = 1; st.chair = true; st.coins = 40;
      walter([WALTER_YARD[0] + 0.9, 0, WALTER_YARD[2] - 0.05], [[0, 'cross', 'smug'], [w('never', 'out'), 'wink', 'wink']], {sit: true, gaze: 'cam'});
      break;
    }
    case 'fixed': {
      st.loc = 'stairs'; const fx = w('fixed', 'fixed'), sc = w('fixed', 'screaming');
      st.stairsFixed = lf >= fx + 10;
      walter([40.95, 0, -150.65], [[0, 'push', 'happy'], [sc - 6, 'proud', 'proud']], {gaze: lf < sc - 6 ? [40.6, 1.0, -152.2] : 'cam'});
      if (lf < sc - 6) st.hammer = {p: [41.2, 0.62, -150.4], swing: (lf % 12) / 12};
      break;
    }
    case 'end': {
      st.sky = 'gold'; st.sold = 1; st.lit = true; st.chair = true; st.coins = 40;
      walter([WALTER_YARD[0] - 0.3, 0, WALTER_YARD[2] + 0.3], [[0, 'present', 'happy'], [w('end', 'one') - 4, 'wink', 'wink']], {gaze: 'cam'});
      st.dollar = {p: [WALTER_YARD[0] - 0.05, 0.7, WALTER_YARD[2] + 0.55], k: cl((lf - w('end', 'dollar') + 4) / 5)};
      break;
    }
  }
  autoGaze(P, []);
  return st;
}
