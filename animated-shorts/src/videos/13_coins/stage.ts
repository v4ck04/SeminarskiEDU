// 13_coins staging (identity timeline). One location: STERLING MOTORS showroom (kits/dealer, DEAL = (0,0,-450)), 1934.
// Cast: eli = the old janitor in overalls (part 1 hero), elisuit = the same man next morning in a suit; mgr = the sneering manager;
// intern = the young intern in an oversized shirt; three salesmen; lawyer1 with the briefcase.
// SITTING ON THE FLOOR: profile view (`floor: true`), knees up, feet flat, hips just above the tiles; the coins lie around them.
import {TOTAL, shotAt, W, T, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {DEAL, DESK, DESK_Y, DOOR, OFFICE, CLOCK, type Sky} from '../../engine/kits/dealer/props';
export {TOTAL, shotAt};

export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: 'deal'; sky: Sky; hours: number; door: number;
  bucket: {p: V3; tilt: number; full: number} | null; pour: number; heap: number; floorCoins: number; stacks: number;
  cup: {p: V3; drop: number} | null; brief: {p: V3; open: number} | null; folder: {p: V3; r: V3} | null; plaque: {p: V3; s: number} | null; badge: V3 | null;
  title: string | null};

const [X, , Z] = DEAL;
const w = (shot: string, word: string, n = 1) => n === 1 ? W(shot, word) : Math.round((T(shot, word, n) - SHOT_REAL[shot]) * 30);
function mv(lf: number, keys: [number, number, number][]): {p: V3; moving: boolean; dir: 1 | -1} {
  if (lf <= keys[0][0]) return {p: [keys[0][1], 0, keys[0][2]], moving: false, dir: 1};
  for (let i = 1; i < keys.length; i++) if (lf < keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1] = keys[i], u = (lf - a) / (b - a);
    return {p: [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], moving: !(x0 === x1 && z0 === z1), dir: x1 >= x0 ? 1 : -1}; }
  const k = keys[keys.length - 1]; return {p: [k[1], 0, k[2]], moving: false, dir: 1};
}

// ---- marks (world)
export const ELI: V3 = [DESK[0] - 1.05, 0, DESK[2] + 0.3];          // janitor at the left end of the desk, facing it
export const MGR: V3 = [DESK[0] + 0.25, 0, DESK[2] - 0.62];         // manager behind the desk
export const HEAP: V3 = [DESK[0] - 0.25, DESK_Y + 0.015, DESK[2] + 0.05];   // coin heap on the glass
export const FLOOR_C: V3 = [DESK[0] - 0.45, 0, DESK[2] + 1.15];     // where the coins are counted on the floor
export const INTERN_SIT: V3 = [FLOOR_C[0] + 0.55, 0, FLOOR_C[2] + 0.12];   // intern sits on the floor, profile facing left (dir -1)
export const ELI_SIT: V3 = [FLOOR_C[0] - 0.75, 0, FLOOR_C[2] + 0.12];       // the old man sits facing him (dir 1)
export const SALES: V3[] = [[DESK[0] + 1.35, 0, DESK[2] + 0.35], [DESK[0] + 1.9, 0, DESK[2] - 0.35], [DESK[0] - 1.9, 0, DESK[2] - 1.0]];
export const INTERN0: V3 = [DESK[0] + 0.55, 0, DESK[2] + 1.2];
const SALESMEN: PersonP['who'][] = ['bankerbare', 'lawyer2', 'shopper2'];
const ENTRY: V3 = [DOOR[0] + 0.5, 0, DOOR[2]];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10.5, nStoryCars: 0,
    loc: 'deal', sky: 'day', hours: 10.25, door: 0, bucket: null, pour: 0, heap: 0, floorCoins: 0, stacks: 0, cup: null, brief: null, folder: null, plaque: null, badge: null, title: null};
  const who = (w0: PersonP['who'], p: V3, still: [number, ActName, Expr?][], o: Partial<PersonP> = {}) => P.push({who: w0, p, ...seq(lf, still), ...o});
  const badgeOn = (p: V3) => { st.badge = [p[0] - 0.11, 0.86, p[2] + 0.14]; };
  const salesmen = (acts: [number, ActName, Expr?][][], gaze: V3 | 'cam' = ELI) => SALESMEN.forEach((wh, i) => who(wh, SALES[i], acts[i % acts.length], {gaze, seed: i * 2.3}));
  const counted = (k: number) => { st.heap = 0; st.floorCoins = 1 - k * 0.9; st.stacks = k; };
  switch (s.name) {
    case 'hook': {   // the bucket tips: coins crash onto the glass; the manager starts to laugh
      st.title = 'HE PAID FOR A CAR IN COINS';
      const tip = cl((lf - 8) / 14);
      st.bucket = {p: [ELI[0] + 0.42, DESK_Y + 0.12 + tip * 0.1, ELI[2] - 0.05], tilt: tip, full: 1 - cl((lf - 14) / 40)};
      st.pour = cl((lf - 12) / 46); st.heap = 0;
      who('eli', ELI, [[0, 'push', 'neutral']], {view: 'side', dir: 1, gaze: HEAP});
      who('mgr', MGR, [[0, 'idle', 'surprised'], [w('hook', 'laughed') + 2, 'cheer', 'grin']], {gaze: ELI}); badgeOn(MGR);
      break;
    }
    case 'bucket': {
      st.heap = 1; st.bucket = {p: [ELI[0] + 0.3, 0.02, ELI[2] + 0.3], tilt: 0, full: 0}; st.floorCoins = 0.35;
      who('eli', ELI, [[0, 'idle', 'neutral'], [16, 'present', 'happy']], {gaze: MGR});
      who('mgr', MGR, [[0, 'cheer', 'grin']], {gaze: ELI}); badgeOn(MGR);
      salesmen([[[0, 'idle', 'surprised'], [10, 'point', 'grin']], [[0, 'cross', 'smirk']], [[0, 'idle', 'surprised']]]);
      who('intern', INTERN0, [[0, 'idle', 'neutral']], {gaze: ELI}); st.folder = {p: [INTERN0[0] + 0.22, 0.62, INTERN0[2] + 0.14], r: [0, 0, 0.2]};
      break;
    }
    case 'out': {
      st.heap = 1; st.floorCoins = 0.35;
      who('mgr', MGR, [[0, 'talk', 'smug'], [w('out', 'get') - 4, 'point', 'angry']], {talk: true, gaze: ELI}); badgeOn(MGR);
      who('eli', ELI, [[0, 'idle', 'worried'], [w('out', 'get'), 'slump', 'sad']], {gaze: MGR});
      break;
    }
    case 'laugh': {
      st.heap = 1; st.floorCoins = 0.35;
      salesmen([[[0, 'cheer', 'grin']], [[0, 'point', 'grin'], [18, 'cheer', 'grin']], [[0, 'cheer', 'grin']]]);
      who('mgr', MGR, [[0, 'cheer', 'grin']], {gaze: ELI}); badgeOn(MGR);
      who('eli', ELI, [[0, 'slump', 'sad']], {gaze: HEAP});
      break;
    }
    case 'except': {   // silence: the intern stops, sets his folder down on the desk
      st.heap = 1; st.floorCoins = 0.35;
      const put = cl((lf - w('except', 'young') + 6) / 12);
      who('intern', INTERN0, [[0, 'idle', 'neutral'], [w('except', 'one') - 4, 'idle', 'sad']], {gaze: ELI});
      st.folder = {p: [INTERN0[0] + 0.22 - put * 0.5, 0.62 - put * 0.08, INTERN0[2] + 0.14 - put * 0.7], r: [-Math.PI / 2 * put, 0, 0.2 * (1 - put)]};
      salesmen([[[0, 'cheer', 'grin']], [[0, 'cross', 'smirk']], [[0, 'idle', 'grin']]]);
      who('eli', ELI, [[0, 'slump', 'sad']], {gaze: HEAP});
      break;
    }
    case 'floor': {   // he walks over, sits on the floor, starts sliding coins into stacks; the old man looks down, surprised
      st.heap = 1; st.floorCoins = 1;
      const sat = 24, a = mv(lf, [[0, INTERN0[0], INTERN0[2]], [sat - 4, INTERN_SIT[0], INTERN_SIT[2]]]);
      if (lf < sat) P.push({who: 'intern', p: a.p, act: 'walk', expr: 'neutral', view: 'side', dir: a.dir});
      else who('intern', INTERN_SIT, [[0, 'push', 'neutral']], {sit: true, floor: true, seat: 0.07, view: 'side', dir: -1, gaze: FLOOR_C});
      st.stacks = cl((lf - sat - 10) / 80) * 0.15;
      who('eli', ELI, [[0, 'slump', 'sad'], [sat, 'idle', 'surprised']], {gaze: INTERN_SIT});
      break;
    }
    case 'hours': {   // 3 HOURS LATER: the clock races, the windows go dark
      st.title = '3 HOURS LATER';
      const u = lf / 42; st.hours = 10.25 + u * 3; st.sky = u > 0.55 ? 'night' : 'day';
      counted(0.2 + u * 0.25);
      who('intern', INTERN_SIT, [[0, 'push', 'neutral']], {sit: true, floor: true, seat: 0.07, view: 'side', dir: -1, gaze: FLOOR_C});
      who('eli', ELI_SIT, [[0, 'idle', 'happy']], {sit: true, floor: true, seat: 0.07, view: 'side', dir: 1, gaze: FLOOR_C});
      break;
    }
    case 'coin': {
      st.sky = 'night'; st.hours = 13.3 + lf / 300; counted(0.45 + lf / 53 * 0.35);
      who('intern', INTERN_SIT, [[0, 'push', 'happy']], {sit: true, floor: true, seat: 0.07, view: 'side', dir: -1, gaze: FLOOR_C});
      who('eli', ELI_SIT, [[0, 'push', 'happy']], {sit: true, floor: true, seat: 0.07, view: 'side', dir: 1, gaze: FLOOR_C});
      break;
    }
    case 'savings': {   // they laugh together
      st.sky = 'night'; st.hours = 13.5; counted(1);
      who('intern', INTERN_SIT, [[0, 'idle', 'happy'], [20, 'cheer', 'grin']], {sit: true, floor: true, seat: 0.07, view: 'side', dir: -1, gaze: ELI_SIT});
      who('eli', ELI_SIT, [[0, 'idle', 'happy'], [14, 'cheer', 'grin']], {sit: true, floor: true, seat: 0.07, view: 'side', dir: 1, gaze: INTERN_SIT});
      break;
    }
    case 'morning': {   // next morning: the street door swings open into a beam of sunlight; the manager sips coffee
      st.title = 'THE NEXT MORNING...'; st.sky = 'morning'; st.hours = 9.0; st.door = cl((lf - 10) / 16);
      who('mgr', MGR, [[0, 'idle', 'smug'], [24, 'idle', 'neutral']], {gaze: lf < 24 ? 'cam' : ENTRY}); badgeOn(MGR);
      st.cup = {p: [MGR[0] - 0.2, 0.66, MGR[2] + 0.22], drop: 0};
      const a = mv(lf, [[0, DOOR[0] + 0.25, DOOR[2]], [26, DOOR[0] + 0.25, DOOR[2]], [58, ENTRY[0] + 1.0, ENTRY[2] + 0.1]]);
      if (lf > 24) P.push({who: 'elisuit', p: a.p, act: a.moving ? 'walk' : 'idle', expr: 'neutral', view: a.moving ? 'side' : 'auto', dir: 1});
      break;
    }
    case 'suit': {   // reveal: the suit, the lawyer with a briefcase; the manager's cup drops and smashes
      st.sky = 'morning'; st.hours = 9.0; st.door = 1;
      const E: V3 = [ENTRY[0] + 1.4, 0, ENTRY[2] + 0.1], L: V3 = [E[0] - 0.75, 0, E[2] - 0.35];
      who('elisuit', E, [[0, 'proud', 'proud']], {gaze: MGR});
      who('lawyer1', L, [[0, 'idle', 'neutral']], {gaze: MGR}); st.brief = {p: [L[0] + 0.3, 0.5, L[2] + 0.12], open: 0};
      who('mgr', MGR, [[0, 'idle', 'surprised'], [14, 'idle', 'shock']], {gaze: E}); badgeOn(MGR);
      st.cup = {p: [MGR[0] - 0.2, 0.66, MGR[2] + 0.22], drop: Math.max(0, (lf - 18) / 9)};
      break;
    }
    case 'car': {   // walking past the display cars, a wave at them: not a car
      st.sky = 'morning'; st.door = 1;
      const a = mv(lf, [[0, ENTRY[0] + 1.4, ENTRY[2] + 0.1], [44, ELI[0] - 0.05, ELI[2] + 0.1]]);
      P.push({who: 'elisuit', p: a.p, ...seq(lf, [[0, 'walk', 'neutral'], [20, 'walk', 'smirk']]), act: a.moving ? 'walk' : 'idle', view: a.moving ? 'side' : 'auto', dir: 1, gaze: MGR});
      const b = mv(lf, [[0, ENTRY[0] + 0.65, ENTRY[2] - 0.25], [44, ELI[0] - 0.75, ELI[2] - 0.2]]);
      P.push({who: 'lawyer1', p: b.p, act: b.moving ? 'walk' : 'idle', expr: 'neutral', view: b.moving ? 'side' : 'auto', dir: 1}); st.brief = {p: [b.p[0] + 0.3, 0.5, b.p[2] + 0.12], open: 0};
      who('mgr', MGR, [[0, 'idle', 'shock']], {gaze: a.p}); badgeOn(MGR); st.cup = {p: [MGR[0] - 0.2, 0.66, MGR[2] + 0.22], drop: 2};
      break;
    }
    case 'dealer': {   // the lawyer opens the briefcase on the glass: the bill of sale
      st.sky = 'morning'; st.door = 1;
      const L: V3 = [ELI[0] - 0.7, 0, ELI[2] - 0.25];
      who('elisuit', ELI, [[0, 'present', 'smug']], {gaze: MGR});
      who('lawyer1', L, [[0, 'push', 'neutral']], {gaze: HEAP});
      st.brief = {p: [DESK[0] - 0.3, DESK_Y + 0.02, DESK[2] + 0.02], open: cl((lf - 8) / 14)};
      who('mgr', MGR, [[0, 'idle', 'shock'], [w('dealer', 'dealership') - 4, 'slump', 'shock']], {gaze: ELI}); badgeOn(MGR); st.cup = {p: [MGR[0] - 0.2, 0.66, MGR[2] + 0.22], drop: 2};
      salesmen([[[0, 'idle', 'shock']], [[0, 'idle', 'surprised']], [[0, 'idle', 'shock']]], MGR);
      break;
    }
    case 'intern': {   // the old man turns to the intern
      st.sky = 'morning'; st.door = 1;
      const I: V3 = [DESK[0] - 0.2, 0, DESK[2] + 1.0];
      who('intern', I, [[0, 'idle', 'surprised']], {gaze: ELI});
      who('elisuit', ELI, [[0, 'idle', 'happy'], [20, 'present', 'happy']], {gaze: I});
      who('mgr', MGR, [[0, 'slump', 'shock']], {gaze: I}); badgeOn(MGR);
      break;
    }
    case 'office': {   // keys + the gold MANAGER plaque go into the intern's hands
      st.title = 'NEW MANAGER'; st.sky = 'morning'; st.door = 1;
      const I: V3 = [DESK[0] - 0.2, 0, DESK[2] + 1.0], u = cl((lf - 6) / 16);
      who('intern', I, [[0, 'idle', 'surprised'], [24, 'cheer', 'grin']], {gaze: lf < 24 ? ELI : 'cam'});
      who('elisuit', ELI, [[0, 'present', 'happy']], {gaze: I});
      st.plaque = {p: [ELI[0] + 0.32 + (I[0] - 0.3 - ELI[0] - 0.32) * u, 0.66 + (lf > 24 ? cl((lf - 24) / 8) * 0.3 : 0), ELI[2] + 0.2 + (I[2] + 0.15 - ELI[2] - 0.2) * u], s: 1.2};
      who('mgr', MGR, [[0, 'slump', 'sad']], {gaze: I}); badgeOn(MGR);
      break;
    }
    case 'part2': {   // close on the old manager: he slowly unpins the badge
      st.title = 'PART 2: WHAT HAPPENED TO THE OLD MANAGER'; st.sky = 'morning'; st.door = 1;
      who('mgr', MGR, [[0, 'slump', 'sad'], [w('part2', 'manager') - 6, 'idle', 'worried']], {gaze: 'cam'});
      const u = cl((lf - 14) / 40); st.badge = [MGR[0] - 0.11 + u * 0.32, 0.86 - u * 0.24, MGR[2] + 0.14 + u * 0.04];
      break;
    }
  }
  autoGaze(P, []);
  return st;
}
export {DEAL, OFFICE, CLOCK};
