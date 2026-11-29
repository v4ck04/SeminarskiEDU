// 04_monopoly staging (identity timeline: staging frame = voice frame).
// Rooms (kits/monopoly ROOMS): parlour (0, -300) / office + court (40, -300) / living room (80, -300); tables at room z - 0.6.
import {TOTAL, shotAt, W, cl, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};

export type BoardS = {p: V3; style: 'landlord' | 'monopoly' | 'kid'; draw: number; s?: number; k?: number; ry?: number};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: 'parlour' | 'office' | 'court' | 'living'; boards: BoardS[]; owns: number; rain: number; patent: number; cheque: number; box: number; boxUp: boolean; stamp: number; year: number; dice: number};

const PZ = -300, PT = -300.6;   // room z, table z
const w = (shot: string, word: string) => W(shot, word);
const BT = 0.555;               // board height (table top)

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], B: BoardS[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0,
    loc: 'parlour', boards: B, owns: 0, rain: -1, patent: 0, cheque: 0, box: 0, boxUp: false, stamp: 0, year: 0, dice: -1};
  switch (s.name) {
    case 'hook': {
      B.push({p: [0, BT, PT], style: 'landlord', draw: 1});
      P.push({who: 'lizzie', p: [0.15, 0, PT - 0.85], ...seq(lf, [[0, 'present', 'proud'], [w('hook', 'evil') - 6, 'point', 'angry']]), gaze: 'cam'});
      break;
    }
    case 'hook2': {
      st.loc = 'office'; st.rain = lf / 30; st.box = 1;
      P.push({who: 'darrow', p: [40.0, 0, PT + 0.3], ...seq(lf, [[0, 'wink', 'smug'], [w('hook2', 'millionaire') - 8, 'cheer', 'grin']]), gaze: 'cam'});
      break;
    }
    case 'draw': {
      const jail = w('draw', '"Go');
      B.push({p: [0, BT, PT], style: 'landlord', draw: cl(lf / (jail + 14))});
      P.push({who: 'lizzie', p: [0.0, 0, PT - 0.85], ...seq(lf, [[0, 'think', 'neutral'], [8, 'point', 'happy'], [jail, 'present', 'grin']]), gaze: [0, 0.5, PT]});
      break;
    }
    case 'point': {
      const one = w('point', 'one'), broke = w('point', 'broke');
      B.push({p: [0, BT, PT], style: 'landlord', draw: 1});
      st.owns = cl((lf - one) / 40); st.dice = lf / 30;
      P.push({who: 'man', p: [-0.95, 0, PT - 0.2], ...seq(lf, [[0, 'idle', 'neutral'], [one + 6, 'cheer', 'grin']]), gaze: [0, 0.5, PT]});
      P.push({who: 'woman', p: [0.95, 0, PT - 0.25], ...seq(lf, [[0, 'idle', 'happy'], [broke - 4, 'slump', 'sad']]), gaze: [0, 0.5, PT]});
      P.push({who: 'kid', p: [0.1, 0, PT - 0.95], ...seq(lf, [[0, 'bounce', 'happy'], [broke - 2, 'tired', 'sad']]), gaze: [0, 0.5, PT]});
      break;
    }
    case 'warn': {
      B.push({p: [0, BT, PT], style: 'landlord', draw: 1});
      P.push({who: 'lizzie', p: [0.15, 0, PT - 0.85], ...seq(lf, [[0, 'idle', 'neutral'], [w('warn', 'warning') - 6, 'point', 'angry']]), gaze: 'cam'});
      break;
    }
    case 'patent': {
      B.push({p: [0, BT, PT], style: 'landlord', draw: 1});
      st.patent = cl((lf - w('patent', 'patents') + 2) / 10);
      P.push({who: 'lizzie', p: [-0.35, 0, PT - 0.85], ...seq(lf, [[0, 'present', 'proud']]), gaze: 'cam'});
      break;
    }
    case 'copies': {
      const d = w('copies', 'draw'), h = w('copies', 'home'), c = w('copies', 'colleges');
      B.push({p: [-0.42, BT, PT + 0.05], style: 'kid', draw: cl((lf - d) / 20), s: 0.42, ry: 0.3},
        {p: [0.42, BT, PT + 0.1], style: 'kid', draw: cl((lf - h) / 20), s: 0.42, ry: -0.2, k: cl((lf - h + 4) / 8)},
        {p: [0.0, BT, PT - 0.3], style: 'kid', draw: cl((lf - c) / 16), s: 0.36, ry: 0.1, k: cl((lf - c + 4) / 8)});
      P.push({who: 'youngman', p: [-1.1, 0, PT], ...seq(lf, [[0, 'point', 'happy']]), gaze: [-0.42, 0.5, PT]});
      P.push({who: 'youngwoman', p: [1.1, 0, PT], ...seq(lf, [[0, 'idle', 'happy'], [h, 'point', 'grin']]), gaze: [0.42, 0.5, PT]});
      P.push({who: 'kid', p: [0.0, 0, PT - 0.95], ...seq(lf, [[0, 'bounce', 'grin']]), gaze: [0, 0.5, PT - 0.3]});
      break;
    }
    case 'parker': {
      st.loc = 'office'; st.stamp = cl((lf - w('parker', 'not') + 2) / 5);
      B.push({p: [40, BT, PT - 0.7], style: 'landlord', draw: 1, s: 0.7});
      P.push({who: 'banker', p: [40.2, 0, PT - 1.6], ...seq(lf, [[0, 'cross', 'smug'], [w('parker', 'not') - 4, 'point', 'smug']])});
      break;
    }
    case 'later': {
      B.push({p: [0, BT, PT], style: 'kid', draw: 1});
      st.dice = (lf - 20) / 30;
      P.push({who: 'man', p: [-0.95, 0, PT - 0.2], ...seq(lf, [[0, 'talk', 'happy']]), gaze: [0, 0.5, PT]});
      P.push({who: 'woman', p: [0.95, 0, PT - 0.25], ...seq(lf, [[0, 'idle', 'happy']]), gaze: [0, 0.5, PT]});
      P.push({who: 'darrow', p: [0.05, 0, PT - 0.95], ...seq(lf, [[0, 'idle', 'neutral'], [w('later', 'homemade') - 4, 'think', 'smirk']]), gaze: [0, 0.5, PT]});
      break;
    }
    case 'home': {
      st.loc = 'living';
      const r = w('home', 'redraws'), c = w('home', 'calls');
      B.push({p: [80, BT, PT], style: 'monopoly', draw: cl((lf - r + 4) / (c - r + 4))});
      st.box = cl((lf - w('home', 'Monopoly') + 2) / 8);
      P.push({who: 'darrow', p: [80.1, 0, PT - 0.85], ...seq(lf, [[0, 'idle', 'smug'], [r - 4, 'point', 'grin'], [w('home', 'Monopoly'), 'wink', 'wink']]), gaze: [80, 0.5, PT]});
      break;
    }
    case 'sell': {
      st.loc = 'office'; st.box = 1;
      P.push({who: 'banker', p: [40.7, 0, PT + 0.25], ...seq(lf, [[0, 'idle', 'surprised'], [w('sell', 'own') - 6, 'present', 'happy']]), gaze: [39.3, 1, PT + 0.25]});
      P.push({who: 'darrow', p: [39.3, 0, PT + 0.25], ...seq(lf, [[0, 'present', 'grin'], [w('sell', 'own') - 4, 'proud', 'smug']]), gaze: [40.7, 1, PT + 0.25]});
      break;
    }
    case 'rich': {
      st.loc = 'office'; st.rain = lf / 30; st.box = 1;
      P.push({who: 'darrow', p: [40.0, 0, PT + 0.3], ...seq(lf, [[0, 'cheer', 'grin']]), gaze: 'cam'});
      break;
    }
    case 'lizzie': {
      B.push({p: [0, BT, PT], style: 'landlord', draw: 1});
      st.cheque = cl((lf - w('lizzie', '$500') + 4) / 8);
      P.push({who: 'lizzie', p: [0.15, 0, PT - 0.85], ...seq(lf, [[0, 'idle', 'surprised'], [w('lizzie', 'buys'), 'slump', 'sad'], [w('lizzie', '$500'), 'shrug', 'sad']]), gaze: 'cam'});
      break;
    }
    case 'decades': {
      st.loc = 'office'; st.box = 1; st.boxUp = true; st.year = 1935 + Math.min(38, Math.floor(lf * 38 / Math.max(1, s.len - 10)));
      break;
    }
    case 'court': {
      st.loc = 'court'; st.patent = cl((lf - w('court', 'dug') + 2) / 8);
      P.push({who: 'magee', p: [39.6, 0, PT + 0.3], ...seq(lf, [[0, 'talk', 'neutral'], [w('court', 'dug') - 4, 'eureka', 'grin']]), talk: lf < w('court', 'dug') - 4, gaze: 'cam'});
      P.push({who: 'banker', p: [41.6, 0, PT + 0.1], ...seq(lf, [[0, 'cross', 'smug'], [w('court', 'dug') + 2, 'idle', 'shock']]), gaze: [39.6, 1, PT + 0.3]});
      break;
    }
    case 'today': {
      st.loc = 'living';
      const bk = w('today', 'bankrupting');
      B.push({p: [80, BT, PT], style: 'monopoly', draw: 1});
      st.owns = cl((lf - bk + 30) / 40); st.dice = lf / 30;
      P.push({who: 'youngwoman', p: [79.05, 0, PT - 0.15], ...seq(lf, [[0, 'idle', 'happy'], [bk - 4, 'slump', 'sad']]), gaze: [80, 0.5, PT]});
      P.push({who: 'youngman', p: [80.95, 0, PT - 0.2], ...seq(lf, [[0, 'think', 'neutral'], [bk - 2, 'tired', 'sad']]), gaze: [80, 0.5, PT]});
      P.push({who: 'kid', p: [80.05, 0, PT - 0.95], ...seq(lf, [[0, 'idle', 'smug'], [bk - 10, 'cheer', 'grin']]), gaze: 'cam'});
      break;
    }
  }
  autoGaze(P, []);
  return st;
}
