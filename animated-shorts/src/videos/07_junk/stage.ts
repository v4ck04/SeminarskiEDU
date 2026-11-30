// 07_junk staging (identity timeline). Places (kits/junk): street + ATM (200), house + mailbox (300), living room (400),
// bank hall (500), president's office (600). Pat = 'pat'; neighbours nb1-3; teller; prez; lawyer1/2; mailman.
import {TOTAL, shotAt, W, T, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {ATM_P, MAILBOX_P, BINS_P, CHAIR_P, CAL_P, VAULT_P, DESK_P, type CheckKind, type PaperKind} from '../../engine/kits/junk/props';
export {TOTAL, shotAt};

export type Loc = 'street' | 'house' | 'living' | 'bank' | 'office';
export type CheckS = {p: V3; r?: V3; s?: number; kind?: CheckKind; sign?: number; mark?: number};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: Loc; checks: CheckS[]; env: {p: V3; open: number; s?: number} | null; pen: V3 | null; phone: {p: V3; r: V3; state: 0 | 1; s?: number} | null;
  cal: {day: string; sub: string; red?: boolean; flip?: number}; bag: {p: V3; fill: number} | null; cash: {p: V3; n: number} | null; vault: number; vaultCash: number;
  papers: {p: V3; kind: PaperKind; r?: V3; s?: number; k?: number}[]; pile: number; bins: number[]; stamp: number};

const w = (shot: string, word: string, n = 1) => n === 1 ? W(shot, word) : Math.round((T(shot, word, n) - SHOT_REAL[shot]) * 30);
function mv(lf: number, keys: [number, number, number][]): {p: V3; moving: boolean; dir: 1 | -1} {
  if (lf <= keys[0][0]) return {p: [keys[0][1], 0, keys[0][2]], moving: false, dir: 1};
  for (let i = 1; i < keys.length; i++) if (lf < keys[i][0]) { const [a, x0, z0] = keys[i - 1], [b, x1, z1] = keys[i], u = (lf - a) / (b - a);
    return {p: [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], moving: !(x0 === x1 && z0 === z1), dir: x1 >= x0 ? 1 : -1}; }
  const k = keys[keys.length - 1]; return {p: [k[1], 0, k[2]], moving: false, dir: 1};
}
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ease = (u: number) => { u = cl(u); return u * u * (3 - 2 * u); };

// marks
export const PAT_ATM: V3 = [ATM_P[0] - 0.45, 0, 0.75];
export const PAT_MB: V3 = [MAILBOX_P[0] - 0.5, 0, MAILBOX_P[2] + 0.35];
export const PAT_CHAIR: V3 = [CHAIR_P[0], 0, CHAIR_P[2] + 0.1];
export const PAT_COUNTER: V3 = [498.4, 0, -0.45];
export const TELLER: V3 = [498.4, 0, -1.85];
export const PREZ: V3 = [DESK_P[0], 0, DESK_P[2] - 0.75];
const SLOT: V3 = [ATM_P[0], 0.8, 0.26];
const HOLD = (p: V3, dx = 0.18): V3 => [p[0] + dx, 0.72, p[2] + 0.2];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], C: CheckS[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0,
    loc: 'street', checks: C, env: null, pen: null, phone: null, cal: {day: 'MON', sub: 'JUNE'}, bag: null, cash: null, vault: 0, vaultCash: 0, papers: [], pile: 12, bins: [0, 0, 0], stamp: 0};
  const pat = (p: V3, still: [number, ActName, Expr?][], o: Partial<PersonP> = {}) => P.push({who: 'pat', p, ...seq(lf, still), ...o});
  switch (s.name) {
    case 'atm': {
      const jk = w('atm', 'joke');
      pat(PAT_ATM, [[0, 'present', 'smirk'], [jk - 4, 'cheer', 'grin']], {gaze: lf < jk - 6 ? [ATM_P[0], 1.0, 0.2] : 'cam'});
      const u = ease((lf - 8) / 40); if (u < 1) C.push({p: lerp3([SLOT[0] - 0.12, 0.8, 0.62], [SLOT[0], 0.8, SLOT[2]], u), r: [-1.35, 0, 0], s: 0.6 * (1 - 0.5 * u)});
      P.push({who: 'nb1', p: [ATM_P[0] - 1.9, 0, 1.7], ...seq(lf, [[0, 'idle', 'surprised'], [jk, 'shrug', 'smirk']]), gaze: PAT_ATM});
      P.push({who: 'nb2', p: [ATM_P[0] + 1.3, 0, 1.9], ...seq(lf, [[0, 'cross', 'neutral'], [jk + 2, 'idle', 'surprised']]), gaze: PAT_ATM});
      P.push({who: 'nb3', p: [ATM_P[0] - 2.8, 0, 2.2], ...seq(lf, [[0, 'idle', 'happy'], [jk - 2, 'point', 'grin']]), gaze: PAT_ATM});
      break;
    }
    case 'mailbox': {
      st.loc = 'house';
      const ml = w('mailbox', 'mailed');
      pat(PAT_MB, [[0, 'idle', 'neutral'], [ml - 6, 'present', 'surprised']], {gaze: [MAILBOX_P[0], 1.0, MAILBOX_P[2]]});
      const u = ease((lf - ml + 8) / 14); st.env = {p: lerp3([MAILBOX_P[0], 1.0, MAILBOX_P[2] + 0.05], HOLD(PAT_MB, 0.25), u), open: 0, s: 0.7};
      const m = mv(lf, [[0, MAILBOX_P[0] + 0.7, 3.0], [60, MAILBOX_P[0] + 3.6, 3.0]]); P.push({who: 'mailman', p: m.p, act: 'walk', expr: 'happy', view: 'side', dir: 1});
      break;
    }
    case 'check': {
      st.loc = 'house';
      pat(PAT_MB, [[0, 'present', 'surprised'], [w('check', '$95,093') - 2, 'idle', 'shock']], {gaze: [PAT_MB[0] + 0.25, 0.85, PAT_MB[2] + 0.4]});
      st.env = {p: [PAT_MB[0] - 0.3, 0.6, PAT_MB[2] + 0.22], open: 1, s: 0.6};
      C.push({p: [PAT_MB[0] + 0.25, 0.85, PAT_MB[2] + 0.42], s: 1.0, kind: 'front'});
      break;
    }
    case 'stamp': {
      st.loc = 'house';
      pat(PAT_MB, [[0, 'idle', 'shock'], [w('stamp', 'stamped'), 'think', 'smirk']], {gaze: [PAT_MB[0] + 0.25, 0.85, PAT_MB[2] + 0.4]});
      C.push({p: [PAT_MB[0] + 0.25, 0.85, PAT_MB[2] + 0.42], s: 1.0, kind: 'front'});
      break;
    }
    case 'trash': {
      st.loc = 'house';
      const t1 = 0, t2 = w('trash', 'toss'), t3 = w('trash', 'into');
      const who: ['nb1' | 'nb2' | 'nb3', V3, number][] = [['nb1', BINS_P[0], t1], ['nb2', BINS_P[1], t2], ['nb3', BINS_P[2], t3]];
      who.forEach(([wh, b, t], i) => { const pp: V3 = [b[0] + 0.55, 0, b[2] + 0.35];
        P.push({who: wh, p: pp, ...seq(lf - t, [[-99, 'idle', 'neutral'], [0, 'present', 'smirk'], [14, 'shrug', 'smug']]), gaze: [b[0], 0.9, b[2]]});
        st.bins[i] = cl((lf - t) / 6) * (lf - t < 26 ? 1 : cl(1 - (lf - t - 26) / 6));
        const u = ease((lf - t - 4) / 12); if (u < 1) C.push({p: lerp3([pp[0] - 0.2, 0.75, pp[2] + 0.15], [b[0], 0.8, b[2]], u), r: [-u * 1.4, 0, u * 2], s: 0.5}); });
      break;
    }
    case 'sign': {
      st.loc = 'house';
      const sg = w('sign', 'signed');
      pat(PAT_MB, [[0, 'think', 'smirk'], [sg - 4, 'point', 'grin']], {gaze: [PAT_MB[0] + 0.25, 0.85, PAT_MB[2] + 0.4]});
      const sig = cl((lf - sg + 2) / 30);
      C.push({p: [PAT_MB[0] + 0.25, 0.85, PAT_MB[2] + 0.42], r: [0, Math.PI, 0], s: 1.0, kind: 'front', sign: sig});
      st.pen = [PAT_MB[0] + 0.25 - 0.22 + 0.44 * sig, 0.87 + 0.02 * Math.sin(lf * 1.3), PAT_MB[2] + 0.47];
      break;
    }
    case 'deposit': {
      const dr = w('deposit', 'dropped'), la = w('deposit', 'laughed');
      const m = mv(lf, [[0, PAT_ATM[0], PAT_ATM[2]], [la - 6, PAT_ATM[0], PAT_ATM[2]], [la + 54, PAT_ATM[0] + 3.4, 1.9]]);
      P.push(m.moving ? {who: 'pat', p: m.p, act: 'walk', expr: 'grin', view: 'side', dir: 1} : {who: 'pat', p: m.p, ...seq(lf, [[0, 'present', 'smirk'], [la - 12, 'cheer', 'grin']]), gaze: lf < la - 12 ? [ATM_P[0], 1, 0.2] : 'cam'});
      const u = ease((lf - dr + 6) / 20); if (u < 1) C.push({p: lerp3([SLOT[0] - 0.12, 0.8, 0.62], [SLOT[0], 0.8, SLOT[2]], u), r: [-1.35, Math.PI, 0], s: 0.6 * (1 - 0.5 * u), kind: 'front', sign: 1});
      break;
    }
    case 'later': {
      st.loc = 'living'; st.cal = {day: lf < 12 ? 'MON' : 'FRI', sub: lf < 12 ? 'JUNE' : '+4 DAYS', flip: lf < 12 ? cl((lf - 4) / 8) : 0};
      break;
    }
    case 'phone': {
      st.loc = 'living'; st.cal = {day: 'FRI', sub: 'JUNE'};
      const bl = w('phone', 'balance'), ne = w('phone', 'nearly'), fa = w('phone', 'fainted');
      pat(PAT_CHAIR, [[0, 'idle', 'neutral'], [bl + 4, 'idle', 'surprised'], [ne, 'idle', 'shock'], [fa + 4, 'slump', 'closed']], {sit: true, gaze: lf < fa ? [PAT_CHAIR[0] + 0.12, 0.85, PAT_CHAIR[2] + 0.35] : undefined});
      const st1: 0 | 1 = lf >= bl + 4 ? 1 : 0, u = ease((lf - fa) / 10);
      st.phone = {p: lerp3([PAT_CHAIR[0] + 0.12, 0.85, PAT_CHAIR[2] + 0.38], [PAT_CHAIR[0] + 0.3, 0.012, PAT_CHAIR[2] + 0.75], u), r: [-0.25 - u * 1.33, 0, u * 0.7], state: st1, s: 1.0};
      break;
    }
    case 'cashed': {
      st.loc = 'living'; st.cal = {day: 'FRI', sub: 'JUNE'};
      pat(PAT_CHAIR, [[0, 'slump', 'closed'], [w('cashed', 'real') - 2, 'idle', 'shock']], {sit: true});
      st.phone = {p: [PAT_CHAIR[0] + 0.3, 0.012, PAT_CHAIR[2] + 0.75], r: [-Math.PI / 2, 0, 0.7], state: 1, s: 1.0};
      break;
    }
    case 'bag': {
      st.loc = 'bank';
      const m = mv(lf, [[0, 498.9, 2.6], [46, PAT_COUNTER[0], PAT_COUNTER[2]]]);
      P.push(m.moving ? {who: 'pat', p: m.p, act: 'walk', expr: 'smug', view: 'side', dir: -1} : {who: 'pat', p: m.p, ...seq(lf, [[0, 'present', 'smug']]), gaze: TELLER});
      st.bag = {p: [m.p[0] + 0.32, 0, m.p[2] + 0.1], fill: 0.05};
      P.push({who: 'teller', p: TELLER, ...seq(lf, [[0, 'idle', 'happy'], [40, 'idle', 'surprised']]), gaze: m.p});
      break;
    }
    case 'teller': {
      st.loc = 'bank';
      const al = w('teller', 'all'), am = w('teller', '$95,093');
      pat(PAT_COUNTER, [[0, 'present', 'smug'], [am, 'cheer', 'grin']], {gaze: lf < am ? TELLER : 'cam'});
      P.push({who: 'teller', p: TELLER, ...seq(lf, [[0, 'present', 'surprised'], [al, 'present', 'worried']]), gaze: PAT_COUNTER});
      const n = cl((lf - 4) / (s.len - 30)); st.cash = {p: [498.4, 0.82, -1.15], n: Math.round(16 * n)};
      st.bag = {p: [PAT_COUNTER[0] + 0.32, 0, PAT_COUNTER[2] + 0.1], fill: 0.05 + 0.95 * cl((lf - am) / 30)};
      break;
    }
    case 'vault': {
      st.loc = 'bank'; st.vaultCash = 1;
      const lk = w('vault', 'locked');
      st.vault = 1 - ease((lf - lk) / 22);
      pat([VAULT_P[0] - 1.25, 0, VAULT_P[2] + 1.2], [[0, 'push', 'grin'], [lk + 24, 'wink', 'wink']], {gaze: lf < lk + 24 ? [VAULT_P[0], 1.1, VAULT_P[2]] : 'cam'});
      break;
    }
    case 'office': {
      st.loc = 'office';
      const no = w('office', 'noticed'), bl = w('office', 'blunder');
      P.push({who: 'prez', p: PREZ, ...seq(lf, [[0, 'idle', 'neutral'], [no - 6, 'present', 'surprised'], [bl, 'idle', 'rage']]), gaze: lf < bl ? [PREZ[0] + 0.2, 0.95, PREZ[2] + 0.35] : 'cam'});
      if (lf >= no - 6) st.papers.push({p: [PREZ[0] + 0.2, 0.95, PREZ[2] + 0.4], kind: 'blunders', k: cl((lf - no + 6) / 6), s: 0.85});
      break;
    }
    case 'lawyers': {
      st.loc = 'office';
      const fu = w('lawyers', 'furious'), th = w('lawyers', 'threatening'), ja = w('lawyers', 'jail');
      P.push({who: 'prez', p: PREZ, ...seq(lf, [[0, 'point', 'rage'], [ja - 2, 'point', 'angry']]), talk: lf < fu, gaze: [600, 1, -0.3]});
      const a = mv(lf, [[0, 598.6, 2.4], [fu + 6, 599.05, -0.3]]), b = mv(lf, [[6, 601.4, 2.6], [fu + 12, 600.95, -0.25]]);
      P.push(a.moving ? {who: 'lawyer1', p: a.p, act: 'walk', expr: 'angry', view: 'side', dir: 1} : {who: 'lawyer1', p: a.p, ...seq(lf, [[0, 'idle', 'angry'], [th, 'point', 'angry']]), gaze: 'cam'});
      P.push(b.moving ? {who: 'lawyer2', p: b.p, act: 'walk', expr: 'angry', view: 'side', dir: -1} : {who: 'lawyer2', p: b.p, ...seq(lf, [[0, 'cross', 'angry']]), gaze: 'cam'});
      if (lf >= th - 4) st.papers.push({p: [a.p[0] + 0.25, 0.85, a.p[2] + 0.25], kind: 'lawsuit', k: cl((lf - th + 4) / 6), s: 1.0});
      break;
    }
    case 'home': {
      st.loc = 'living'; st.cal = {day: 'FRI', sub: 'JULY'};
      pat(PAT_CHAIR, [[0, 'cross', 'smug'], [w('home', 'money'), 'shrug', 'smirk']], {sit: true, gaze: 'cam'});
      st.papers.push({p: [CHAIR_P[0] + 0.95, 0.33, CHAIR_P[2] - 0.2], kind: 'lawsuit', r: [-Math.PI / 2, 0, 0.3], s: 0.6});
      break;
    }
    case 'deadline': {
      st.loc = 'living'; st.cal = {day: 'MISSED', sub: 'DEADLINE', red: true};
      const dl = w('deadline', 'deadline');
      pat([CAL_P[0] + 0.85, 0, -1.9], [[0, 'idle', 'smirk'], [dl - 10, 'point', 'grin']], {pointUp: true, gaze: lf < dl + 20 ? CAL_P : 'cam'});
      st.papers.push({p: [CAL_P[0] - 0.75, 1.7, -2.93], kind: 'deadline', s: 0.9, k: cl((lf - w('deadline', 'legal') + 4) / 6)});
      break;
    }
    case 'sorry': {
      st.loc = 'living'; st.cal = {day: 'MISSED', sub: 'DEADLINE', red: true};
      const ap = w('sorry', 'apology');
      pat([LIVING_X + 0.2, 0, -1.2], [[0, 'idle', 'smug'], [ap - 8, 'present', 'happy']], {gaze: 'cam'});
      st.papers.push({p: [LIVING_X + 0.2, 0.72, -0.95], kind: 'sorry', s: 0.9, k: cl((lf - ap + 8) / 6)});
      break;
    }
    case 'letter': {
      st.loc = 'house';
      const ap = w('letter', 'apologized');
      pat(PAT_MB, [[0, 'idle', 'neutral'], [ap, 'cheer', 'grin']], {gaze: lf < ap ? [PAT_MB[0] + 0.8, 1.0, PAT_MB[2] + 0.2] : 'cam'});
      const m = mv(lf, [[0, MAILBOX_P[0] + 3.4, 6.3], [36, PAT_MB[0] + 0.85, PAT_MB[2] + 0.2]]);
      P.push(m.moving ? {who: 'mailman', p: m.p, act: 'walk', expr: 'happy', view: 'side', dir: -1} : {who: 'mailman', p: m.p, ...seq(lf, [[0, 'present', 'happy']]), gaze: PAT_MB});
      if (lf >= ap - 10) st.papers.push({p: [PAT_MB[0] + 0.2, 0.85, PAT_MB[2] + 0.3], kind: 'apology', k: cl((lf - ap + 10) / 6), s: 0.9});
      break;
    }
    case 'return': {
      st.loc = 'bank';
      const pe = w('return', 'penny');
      pat(PAT_COUNTER, [[0, 'present', 'happy'], [pe, 'idle', 'smug']], {gaze: TELLER});
      P.push({who: 'teller', p: TELLER, ...seq(lf, [[0, 'idle', 'surprised'], [pe - 6, 'cheer', 'grin']]), gaze: PAT_COUNTER});
      st.bag = {p: [PAT_COUNTER[0] + 0.32, 0, PAT_COUNTER[2] + 0.1], fill: 1 - cl(lf / 40)}; st.cash = {p: [498.4, 0.82, -1.15], n: Math.round(16 * cl(lf / 40))};
      break;
    }
    case 'write': {
      st.loc = 'bank'; st.cash = {p: [498.4, 0.82, -1.15], n: 16};
      const sc = w('write', 'scribbled'), co = w('write', 'corner');
      pat(PAT_COUNTER, [[0, 'think', 'smirk'], [sc - 4, 'point', 'grin']], {gaze: [498.4, 0.95, -0.85]});
      P.push({who: 'teller', p: TELLER, ...seq(lf, [[0, 'idle', 'happy']]), gaze: PAT_COUNTER});
      const mk = cl((lf - sc) / Math.max(1, co - sc));
      C.push({p: [498.4, 0.818, -0.95], r: [-Math.PI / 2, 0, 0], s: 1.0, kind: 'mine', mark: mk});
      st.pen = [498.4 - 0.25 + 0.4 * mk, 0.9 + 0.015 * Math.sin(lf * 1.5), -1.0];
      break;
    }
    case 'paid': {
      st.loc = 'bank'; st.cash = {p: [498.4, 0.82, -1.15], n: 16};
      const ca = w('paid', 'cashed');
      st.stamp = lf < ca - 6 ? 0 : lf < ca ? cl((lf - ca + 6) / 6) : cl(1 - (lf - ca) / 8);
      pat(PAT_COUNTER, [[0, 'idle', 'smirk'], [ca + 4, 'wink', 'wink']], {gaze: lf < ca + 4 ? [498.4, 0.95, -0.85] : 'cam'});
      P.push({who: 'teller', p: TELLER, ...seq(lf, [[0, 'present', 'happy'], [ca + 10, 'idle', 'happy']]), gaze: PAT_COUNTER});
      C.push({p: [498.4, 0.818, -0.95], r: [-Math.PI / 2, 0, 0], s: 1.0, kind: lf >= ca ? 'paid' : 'mine', mark: 1});
      break;
    }
  }
  autoGaze(P, []);
  return st;
}
const LIVING_X = 400;
