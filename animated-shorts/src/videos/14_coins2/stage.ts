// 13_coins PART 2 staging (identity timeline). STERLING MOTORS again (kits/dealer, DEAL = (0,0,-450)), now with the owner's OFFICE
// behind the showroom's back wall (an interior window looks into it). Cast: elisuit = the old man, now the owner; mgr = the ex-manager
// (suit, MANAGER badge) who becomes mgri (oversized white shirt, INTERN badge); the three salesmen; mom + kid with the glass jar.
// The hook is a 2.5 s recap of part 1 (bucket, counting, the cup) under a sepia tint, then a freeze on the manager's face.
import {TOTAL, shotAt, W, T, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {DESK, DESK_Y, DOOR, OFF_DESK, OFF_DESK_Y, type Sky} from '../../engine/kits/dealer/props';
export {TOTAL, shotAt};

export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  room: 'show' | 'office'; sky: Sky; hours: number; door: number; drawer: number; recap: boolean;
  bucket: {p: V3; tilt: number; full: number} | null; pour: number; heap: number; floorCoins: number; stacks: number;
  cup: {p: V3; drop: number} | null; box: V3 | null; jar: V3 | null; tray: V3 | null; broom: {p: V3; sw: number} | null; rag: V3 | null; photo: {p: V3; s: number} | null;
  badges: {p: V3; intern?: boolean; s?: number}[]};

const w = (shot: string, word: string, n = 1) => n === 1 ? W(shot, word) : Math.round((T(shot, word, n) - SHOT_REAL[shot]) * 30);
function mv(lf: number, keys: [number, number, number][]): {p: V3; moving: boolean; dir: 1 | -1} {
  if (lf <= keys[0][0]) return {p: [keys[0][1], 0, keys[0][2]], moving: false, dir: 1};
  for (let i = 1; i < keys.length; i++) if (lf < keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1] = keys[i], u = (lf - a) / (b - a);
    return {p: [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], moving: !(x0 === x1 && z0 === z1), dir: x1 >= x0 ? 1 : -1}; }
  const k = keys[keys.length - 1]; return {p: [k[1], 0, k[2]], moving: false, dir: 1};
}

// ---- marks (world). Showroom marks = part 1's.
export const ELI: V3 = [DESK[0] - 1.05, 0, DESK[2] + 0.3];
export const MGR: V3 = [DESK[0] + 0.25, 0, DESK[2] - 0.62];
export const HEAP: V3 = [DESK[0] - 0.25, DESK_Y + 0.015, DESK[2] + 0.05];
export const FLOOR_C: V3 = [DESK[0] - 0.45, 0, DESK[2] + 1.15];
export const SIT_R: V3 = [FLOOR_C[0] + 0.55, 0, FLOOR_C[2] + 0.12];     // a counter on the floor, facing left
export const SIT_L: V3 = [FLOOR_C[0] - 0.75, 0, FLOOR_C[2] + 0.12];     // the other one, facing right
export const SALES: V3[] = [[DESK[0] + 1.35, 0, DESK[2] + 0.35], [DESK[0] + 1.9, 0, DESK[2] - 0.35], [DESK[0] + 2.4, 0, DESK[2] + 0.7]];
const SALESMEN: PersonP['who'][] = ['bankerbare', 'lawyer2', 'shopper2'];
// office
export const OWNER: V3 = [OFF_DESK[0], 0, OFF_DESK[2] - 0.55];          // seated behind the desk
export const VISITOR: V3 = [OFF_DESK[0] - 0.35, 0, OFF_DESK[2] + 0.95]; // the ex-manager in front of the desk
export const WATCH: V3 = [DESK[0] + 0.1, 0, DESK[2] - 4.35];             // the owner standing at the office window, looking out
export const CORNER_BUCKET: V3 = [DESK[0] - 2.3, 0, DESK[2] - 3.0];      // the old bucket in the showroom corner
export const WINDOW_SPOT: V3 = [-5.55, 0, DESK[2] + 4.6];                // washing the left-wall window
const ENTRY: V3 = [DOOR[0] + 0.5, 0, DOOR[2]];
export const BUCKET_DESK: V3 = [OFF_DESK[0] - 0.35, OFF_DESK_Y, OFF_DESK[2] + 0.12];   // the bucket after it slid across (visitor side)
export const PHOTO: V3 = [OFF_DESK[0] + 0.42, OFF_DESK_Y + 0.26, OFF_DESK[2] - 0.05];
const OFFICE_DOOR_IN: V3 = [OFF_DESK[0] + 0.0, 0, OFF_DESK[2] + 4.3];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10.5, nStoryCars: 0,
    room: 'show', sky: 'day', hours: 10.5, door: 0, drawer: 0, recap: false, bucket: null, pour: 0, heap: 0, floorCoins: 0, stacks: 0,
    cup: null, box: null, jar: null, tray: null, broom: null, rag: null, photo: null, badges: []};
  const who = (w0: PersonP['who'], p: V3, still: [number, ActName, Expr?][], o: Partial<PersonP> = {}) => P.push({who: w0, p, ...seq(lf, still), ...o});
  const badge = (p: V3, intern = false) => st.badges.push({p: [p[0] - 0.11, 0.86, p[2] + 0.14], intern});
  const salesmen = (acts: [number, ActName, Expr?][][], gaze: V3 | 'cam') => SALESMEN.forEach((wh, i) => who(wh, SALES[i], acts[i % acts.length], {gaze, seed: i * 2.3}));
  const floorSit = (wh: PersonP['who'], p: V3, dir: 1 | -1, still: [number, ActName, Expr?][], gaze: V3) => who(wh, p, still, {sit: true, floor: true, seat: 0.07, view: 'side', dir, gaze});
  switch (s.name) {
    case 'hook': {   // recap of part 1 (sepia): pour / counting / the cup -> freeze on the manager
      st.recap = lf < 44;
      if (lf < 14) { const tip = cl((lf + 6) / 10);
        st.bucket = {p: [ELI[0] + 0.42, DESK_Y + 0.12 + tip * 0.1, ELI[2] - 0.05], tilt: tip, full: 1 - cl(lf / 20)}; st.pour = cl((lf + 14) / 40);
        who('eli', ELI, [[0, 'push', 'neutral']], {view: 'side', dir: 1, gaze: HEAP});
        who('mgr', MGR, [[0, 'cheer', 'grin']], {gaze: ELI}); badge(MGR); }
      else if (lf < 28) { st.heap = 1; st.floorCoins = 0.6; st.stacks = 0.5 + (lf - 14) / 40; st.sky = 'night'; st.hours = 13.3;
        floorSit('intern', SIT_R, -1, [[0, 'push', 'happy']], FLOOR_C); floorSit('eli', SIT_L, 1, [[0, 'push', 'happy']], FLOOR_C); }
      else { st.sky = 'morning'; st.door = 1;
        who('mgr', MGR, [[0, 'idle', 'shock']], {gaze: 'cam'}); badge(MGR);
        st.cup = {p: [MGR[0] - 0.2, 0.66, MGR[2] + 0.22], drop: lf < 44 ? cl((lf - 30) / 9) : 0.999}; }
      break;
    }
    case 'now': {   // the office: the owner sits calmly; the ex-manager walks in carrying a box of his things
      st.room = 'office';
      who('elisuit', OWNER, [[0, 'idle', 'neutral']], {sit: true, seat: 0.245, gaze: VISITOR});
      const a = mv(lf, [[0, OFFICE_DOOR_IN[0] - 1.2, OFFICE_DOOR_IN[2] - 1.2], [30, VISITOR[0] - 0.35, VISITOR[2] + 0.15]]);
      P.push({who: 'mgr', p: a.p, act: a.moving ? 'walk' : 'idle', expr: 'worried', view: a.moving ? 'side' : 'auto', dir: a.dir, sweat: true, gaze: OWNER});
      st.box = [a.p[0] + (a.moving ? a.dir * 0.2 : 0), 0.52, a.p[2] + 0.2]; badge(a.p);
      break;
    }
    case 'sure': {
      st.room = 'office';
      who('mgr', VISITOR, [[0, 'idle', 'worried']], {sweat: true, gaze: OWNER}); st.box = [VISITOR[0], 0.52, VISITOR[2] + 0.2]; badge(VISITOR);
      who('elisuit', OWNER, [[0, 'idle', 'neutral']], {sit: true, seat: 0.245, gaze: VISITOR});
      break;
    }
    case 'smiled': {   // a smile, then the bucket slides across the desk
      st.room = 'office';
      who('elisuit', OWNER, [[0, 'idle', 'happy'], [w('smiled', 'slid') - 4, 'push', 'happy']], {sit: true, seat: 0.245, gaze: VISITOR});
      who('mgr', VISITOR, [[0, 'idle', 'worried'], [w('smiled', 'desk'), 'idle', 'surprised']], {sweat: true, gaze: OWNER}); st.box = [VISITOR[0], 0.52, VISITOR[2] + 0.2]; badge(VISITOR);
      const u = cl((lf - w('smiled', 'slid')) / 26);
      st.bucket = {p: [OFF_DESK[0] + 0.45 - u * 0.8, OFF_DESK_Y, OFF_DESK[2] - 0.05 + u * 0.17], tilt: 0, full: 0};
      break;
    }
    case 'bucket': {   // close: THE SAME BUCKET, an INTERN badge beside it
      st.room = 'office';
      st.bucket = {p: BUCKET_DESK, tilt: 0, full: 0};
      st.badges.push({p: [BUCKET_DESK[0] + 0.3, OFF_DESK_Y + 0.03, BUCKET_DESK[2] + 0.08], intern: true, s: 1.4});
      who('mgr', VISITOR, [[0, 'idle', 'shock']], {sweat: true, gaze: [OFF_DESK[0], 0.6, OFF_DESK[2]]}); st.box = [VISITOR[0], 0.52, VISITOR[2] + 0.2]; badge(VISITOR);
      who('elisuit', OWNER, [[0, 'idle', 'happy']], {sit: true, seat: 0.245, gaze: VISITOR});
      break;
    }
    case 'notfired': {
      st.room = 'office';
      st.bucket = {p: BUCKET_DESK, tilt: 0, full: 0};
      st.badges.push({p: [BUCKET_DESK[0] + 0.3, OFF_DESK_Y + 0.03, BUCKET_DESK[2] + 0.08], intern: true, s: 1.4});
      who('elisuit', OWNER, [[0, 'idle', 'happy'], [w('notfired', 'start') - 2, 'present', 'smirk']], {sit: true, seat: 0.245, talk: true, gaze: VISITOR});
      who('mgr', VISITOR, [[0, 'idle', 'surprised'], [w('notfired', 'new') - 2, 'slump', 'shock']], {sweat: true, gaze: OWNER}); st.box = [VISITOR[0], 0.52, VISITOR[2] + 0.2]; badge(VISITOR);
      break;
    }
    case 'windows': {   // the oversized shirt, a rag on the big window
      who('mgri', WINDOW_SPOT, [[0, 'push', 'sad']], {view: 'side', dir: -1, gaze: [WINDOW_SPOT[0] - 0.5, 1.3, WINDOW_SPOT[2]]}); badge(WINDOW_SPOT, true);
      st.rag = [WINDOW_SPOT[0] - 0.38, 1.15, WINDOW_SPOT[2]];
      break;
    }
    case 'coffee': {   // carrying a tray of coffee to the salesmen
      const a = mv(lf, [[0, DESK[0] - 1.6, DESK[2] + 1.3], [30, SALES[0][0] - 0.55, SALES[0][2] + 0.4]]);
      P.push({who: 'mgri', p: a.p, act: a.moving ? 'walk' : 'idle', expr: 'tired', view: a.moving ? 'side' : 'auto', dir: 1}); badge(a.p, true);
      st.tray = [a.p[0] + 0.25, 0.6, a.p[2] + 0.12];
      salesmen([[[0, 'cross', 'smug']], [[0, 'idle', 'smirk']], [[0, 'cross', 'smirk']]], a.p);
      break;
    }
    case 'boss': {   // sweeping; they point and laugh behind his back
      const B: V3 = [DESK[0] - 0.9, 0, DESK[2] + 1.2], sw = Math.sin(lf * 0.25) * 0.12;
      who('mgri', B, [[0, 'push', 'sad']], {view: 'side', dir: -1, gaze: [B[0] - 0.6, 0, B[2]]}); badge(B, true);
      st.broom = {p: [B[0] - 0.45, 0.8, B[2] + 0.06], sw};
      salesmen([[[0, 'point', 'grin'], [w('boss', 'laughed') - 4, 'cheer', 'grin']], [[0, 'cross', 'smirk'], [w('boss', 'laughed'), 'cheer', 'grin']], [[0, 'idle', 'smug']]], B);
      break;
    }
    case 'mother': {   // the street door opens: a thin mother, her boy, a glass jar of coins
      st.door = cl((lf - 4) / 14);
      const a = mv(lf, [[0, DOOR[0] + 0.3, DOOR[2]], [12, DOOR[0] + 0.3, DOOR[2]], [62, ENTRY[0] + 1.6, ENTRY[2] + 0.2]]);
      if (lf > 10) { P.push({who: 'mom', p: a.p, act: a.moving ? 'walk' : 'idle', expr: 'worried', view: a.moving ? 'side' : 'auto', dir: 1, gaze: SALES[0]});
        st.jar = [a.p[0] + 0.2, 0.58, a.p[2] + 0.14];
        const k: V3 = [Math.max(a.p[0] - 0.45, -5.55), 0, a.p[2] + 0.35]; P.push({who: 'kid', p: k, act: a.moving ? 'walk' : 'idle', expr: 'neutral', view: a.moving ? 'side' : 'auto', dir: 1, gaze: a.p}); }
      break;
    }
    case 'laughed': {   // they laugh at her, just like he once did; he looks at the old bucket in the corner
      const M0: V3 = [ENTRY[0] + 3.2, 0, ENTRY[2] - 0.6], G: V3 = [DESK[0] - 0.4, 0, DESK[2] + 1.6];
      who('mom', M0, [[0, 'idle', 'sad']], {gaze: SALES[0]}); st.jar = [M0[0] + 0.2, 0.58, M0[2] + 0.14];
      who('kid', [M0[0] - 0.45, 0, M0[2] + 0.35], [[0, 'idle', 'sad']], {gaze: M0});
      salesmen([[[0, 'cheer', 'grin']], [[0, 'point', 'grin']], [[0, 'cheer', 'grin']]], M0);
      who('mgri', G, [[0, 'idle', 'worried'], [w('laughed', 'just'), 'idle', 'sad']], {gaze: lf < w('laughed', 'just') ? M0 : CORNER_BUCKET}); badge(G, true);
      st.bucket = {p: CORNER_BUCKET, tilt: 0, full: 0};
      break;
    }
    case 'floor': {   // this time HE gets down on the floor; the jar is tipped out, the boy sits with him
      st.floorCoins = 1; st.stacks = cl((lf - 30) / 120) * 0.3; st.bucket = {p: CORNER_BUCKET, tilt: 0, full: 0};
      const sat = 26, a = mv(lf, [[0, DESK[0] - 0.4, DESK[2] + 1.6], [sat - 4, SIT_R[0], SIT_R[2]]]);
      if (lf < sat) { P.push({who: 'mgri', p: a.p, act: 'walk', expr: 'neutral', view: 'side', dir: a.dir}); badge(a.p, true); }
      else floorSit('mgri', SIT_R, -1, [[0, 'push', 'neutral']], FLOOR_C);
      who('mom', [SIT_L[0] - 0.35, 0, SIT_L[2] - 0.5], [[0, 'idle', 'surprised']], {gaze: SIT_R}); st.jar = [SIT_L[0] - 0.15, 0.58, SIT_L[2] - 0.36];
      floorSit('kid', SIT_L, 1, [[0, 'idle', 'surprised'], [50, 'push', 'happy']], FLOOR_C);
      break;
    }
    case 'count': {   // ...and through the office glass, the old man watches and smiles
      st.floorCoins = 0.7; st.stacks = 0.35 + lf / 150; st.bucket = {p: CORNER_BUCKET, tilt: 0, full: 0};
      floorSit('mgri', SIT_R, -1, [[0, 'push', 'happy']], FLOOR_C);
      floorSit('kid', SIT_L, 1, [[0, 'push', 'happy']], FLOOR_C);
      who('mom', [SIT_L[0] - 0.35, 0, SIT_L[2] - 0.5], [[0, 'idle', 'happy']], {gaze: SIT_R}); st.jar = [SIT_L[0] - 0.15, 0.58, SIT_L[2] - 0.36];
      who('elisuit', WATCH, [[0, 'idle', 'neutral'], [12, 'idle', 'happy']], {gaze: FLOOR_C});
      break;
    }
    case 'why': {   // back in the office: he opens the drawer and takes out an old photo
      st.room = 'office'; st.drawer = cl((lf - 6) / 14);
      who('elisuit', OWNER, [[0, 'idle', 'neutral'], [30, 'present', 'sad']], {sit: true, seat: 0.245, gaze: [OFF_DESK[0] + 0.5, 0.6, OFF_DESK[2]]});
      if (lf > 28) { const u = cl((lf - 28) / 16); st.photo = {p: [PHOTO[0] + 0.2 * (1 - u), PHOTO[1] - 0.25 * (1 - u), PHOTO[2]], s: 1}; }
      break;
    }
    case 'part3': {   // close on the faded photo
      st.room = 'office'; st.drawer = 1;
      who('elisuit', OWNER, [[0, 'present', 'sad']], {sit: true, seat: 0.245, gaze: PHOTO});
      st.photo = {p: PHOTO, s: 1};
      break;
    }
  }
  autoGaze(P, []);
  return st;
}
