// 11_money (16:9 explainer) staging: ONE table of shots drives the stage, the studio screen, the stickers and the camera (takes.ts).
// Places: STUDIO (Max + the chart screen, kits/money), Sam's LIVING room (kits/junk 400), OFFICE (600), BANK hall (500),
// the HOOD (house fronts, 300) and the downtown STREET (x 0).
import {TOTAL, shotAt, W, cl, type V3} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {ChartState, ChartKind} from '../../engine/kits/money/props';
export {TOTAL, shotAt};

export type Loc = 'studio' | 'living' | 'office' | 'bank' | 'hood' | 'street';
export type Sticker = {t: number; text: string; sub?: string; col?: string};
export type Cam = {sub: string | string[]; size: 'CU' | 'MCU' | 'MS' | 'FS' | 'WS'; az: number; el: number; fov: number; push?: number};
type Pose = [ActName, Expr];
export type Shot = {loc: Loc; chart?: {kind: ChartKind; text?: string; sub?: string; base?: number; steps?: string[]}; who?: 'max' | 'sam' | 'none'; pose?: Pose; pose2?: [string, Pose];
  sit?: boolean; extra?: 'boss' | 'teller' | 'neighbor' | 'car' | 'phone' | 'bag' | 'jar'; cam: Cam; cam2?: [string, Cam]; stick?: [string, string, string?, string?][]};

const SCREEN = 'pos:0.9,1.95,-302.9,1.25', MAXSCREEN: string[] = ['maxhost', 'pos:0.9,1.95,-302.9,1.1'];
const BLUE = '#3d8be0', RED = '#e0503d', GREEN = '#3fb06a', GOLD = '#f2b234';
const scr = (o: Partial<Cam> = {}): Cam => ({sub: SCREEN, size: 'MCU', az: 0, el: 0, fov: 34, push: 1.02, ...o});
const mx = (o: Partial<Cam> = {}): Cam => ({sub: 'maxhost', size: 'MS', az: 15, el: 3, fov: 38, push: 1.02, ...o});
const both = (o: Partial<Cam> = {}): Cam => ({sub: MAXSCREEN, size: 'MS', az: 12, el: 5, fov: 38, push: 1.02, ...o});
const sm = (o: Partial<Cam> = {}): Cam => ({sub: 'sam', size: 'MS', az: 20, el: 4, fov: 38, push: 1.02, ...o});
const title = (text: string, sub?: string) => ({kind: 'title' as ChartKind, text, sub});

export const SHOTS: Record<string, Shot> = {
  o1: {loc: 'living', who: 'sam', sit: true, pose: ['idle', 'neutral'], cam: sm({az: 25}), stick: [['earned', '$40,000', 'A YEAR · AGE 25', BLUE]]},
  o2: {loc: 'living', who: 'sam', pose: ['tired', 'sad'], extra: 'phone', cam: sm({size: 'MCU', fov: 40, az: 10}), stick: [['broke', '$12.40', 'END OF THE MONTH', RED]]},
  o3: {loc: 'street', who: 'sam', pose: ['proud', 'proud'], extra: 'car', cam: {sub: ['sam', 'pos:3.6,0.8,9.3,2.2'], size: 'FS', az: -20, el: 8, fov: 50, push: 1.02}, stick: [['earned', '$80,000', 'A YEAR · AGE 35', GREEN]]},
  o4: {loc: 'living', who: 'sam', pose: ['slump', 'sad'], extra: 'phone', cam: sm({size: 'MCU', fov: 40, az: -15}), stick: [['still', '$12.40', 'STILL', RED]]},
  o5: {loc: 'street', who: 'sam', pose: ['tired', 'tired'], extra: 'car', cam: {sub: ['sam', 'pos:3.6,0.8,9.3,2.2'], size: 'FS', az: -20, el: 8, fov: 50, push: 1.02}},
  o6: {loc: 'living', who: 'sam', sit: true, pose: ['think', 'worried'], cam: sm({az: -20})},
  o7: {loc: 'studio', who: 'none', chart: title('5 HIDDEN MONEY TRAPS', "WHY EARNING MORE ISN'T ENOUGH"), cam: scr({push: 1.08})},
  i1: {loc: 'studio', who: 'max', pose: ['wave', 'happy'], pose2: ['Earning', ['present', 'happy']], chart: title('HI, I\'M MAX', 'MONEY · PSYCHOLOGY · HABITS'), cam: mx()},
  i2: {loc: 'studio', who: 'max', pose: ['present', 'neutral'], chart: title('EARNING ≠ HAVING'), cam: both()},
  i3: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: title('SALARY → ? → WEALTH', 'WHAT COMES IN vs WHAT STAYS'), cam: scr(), stick: [['leak.', 'THE LEAK', '', RED]]},
  i4: {loc: 'studio', who: 'max', pose: ['point', 'grin'], chart: title("SAM'S FIRST RAISE"), cam: mx({az: -10})},
  c1a: {loc: 'office', who: 'sam', pose: ['idle', 'surprised'], pose2: ['Amazing!', ['cheer', 'grin']], extra: 'boss', cam: {sub: ['sam', 'prez'], size: 'MS', az: 25, el: 6, fov: 40, push: 1.04}, stick: [['$5,000', '+$5,000', 'A YEAR', GREEN]]},
  c1b: {loc: 'street', who: 'sam', pose: ['cheer', 'grin'], extra: 'bag', cam: sm({size: 'FS', az: 30, fov: 40}), stick: [['dinner', 'DINNER OUT', '−$80', RED]]},
  c1c: {loc: 'living', who: 'sam', pose: ['proud', 'proud'], cam: {sub: 'sam', size: 'FS', az: 15, el: 8, fov: 44, push: 1.04}, stick: [['apartment,', 'NICER APARTMENT', '+$400 / MONTH', RED]]},
  c1d: {loc: 'living', who: 'sam', pose: ['present', 'happy'], extra: 'phone', cam: sm({az: 25}), stick: [['phone.', 'NEW PHONE', '−$1,000', RED], ['gym', 'GYM', '$40 / MONTH', RED], ['streaming', 'STREAMING ×3', '$45 / MONTH', RED]]},
  c1e: {loc: 'living', who: 'sam', sit: true, pose: ['cross', 'smug'], cam: sm({size: 'MCU', fov: 40, az: 20})},
  c1f: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'income', base: 0, steps: ['rose']}, cam: scr()},
  c1g: {loc: 'studio', who: 'max', pose: ['present', 'neutral'], chart: title('LIFESTYLE CREEP', 'LIFESTYLE INFLATION'), cam: both()},
  c1h: {loc: 'studio', who: 'max', pose: ['think', 'neutral'], chart: title('SPENDING EXPANDS', "TO FILL THE INCOME AVAILABLE"), cam: mx(), cam2: ['Spending', scr()]},
  c1i: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'income', base: 0, steps: ['red', 'green']}, cam: scr({push: 1.06})},
  c1j: {loc: 'living', who: 'sam', sit: true, pose: ['idle', 'happy'], cam: sm({size: 'MCU', fov: 40, az: -10})},
  c2a: {loc: 'living', who: 'sam', sit: true, pose: ['think', 'neutral'], cam: sm({az: 30})},
  c2b: {loc: 'studio', who: 'max', pose: ['present', 'neutral'], chart: title('THE HEDONIC TREADMILL', 'HEDONIC ADAPTATION'), cam: both()},
  c2c: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'happy'}, cam: scr()},
  c2d: {loc: 'studio', who: 'max', pose: ['shrug', 'neutral'], chart: {kind: 'happy', base: 0, steps: ['looking']}, cam: scr({push: 1.06})},
  c2e: {loc: 'studio', who: 'max', pose: ['present', 'surprised'], chart: title('1978: LOTTERY WINNERS', 'NOT MUCH HAPPIER, MONTHS LATER'), cam: both(), cam2: ['Months', scr()]},
  c2f: {loc: 'studio', who: 'max', pose: ['shrug', 'smirk'], chart: title('EVEN A JACKPOT WEARS OFF'), cam: mx({size: 'MCU', fov: 40})},
  c2g: {loc: 'street', who: 'sam', pose: ['cheer', 'grin'], pose2: ['But', ['tired', 'tired']], extra: 'car', cam: {sub: ['sam', 'pos:3.6,0.8,9.3,2.2'], size: 'FS', az: -20, el: 8, fov: 50, push: 1.02}, stick: [['joy', 'THE JOY', '≈ A FEW WEEKS', GOLD], ['payment', 'THE PAYMENT', '5 YEARS', RED]]},
  c2h: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: title('FEELING: TEMPORARY', 'COST: PERMANENT'), cam: mx({size: 'MCU', fov: 40, az: -10})},
  c3a: {loc: 'hood', who: 'sam', pose: ['idle', 'neutral'], extra: 'neighbor', cam: {sub: 'pos:304,1.4,3.5,6', size: 'FS', az: 0, el: 14, fov: 44, push: 1.03}},
  c3b: {loc: 'hood', who: 'sam', pose: ['idle', 'surprised'], extra: 'neighbor', cam: {sub: ['nb2', 'pos:308.6,0.8,2.6,2.2'], size: 'FS', az: -20, el: 6, fov: 40, push: 1.04}, stick: [['truck.', 'NEW TRUCK', "NEIGHBOR", GOLD]]},
  c3c: {loc: 'hood', who: 'sam', pose: ['present', 'surprised'], extra: 'phone', cam: sm({size: 'MCU', fov: 40, az: 15}), stick: [['Bali.', 'BALI TRIP ✈', 'COWORKER', GOLD]]},
  c3d: {loc: 'hood', who: 'sam', pose: ['idle', 'worried'], extra: 'neighbor', cam: {sub: ['sam', 'nb1'], size: 'MS', az: 20, el: 6, fov: 38, push: 1.04}, stick: [['house.', 'NEW HOUSE', 'FRIEND', GOLD]]},
  c3e: {loc: 'hood', who: 'sam', pose: ['slump', 'sad'], cam: sm({size: 'MCU', fov: 40})},
  c3f: {loc: 'studio', who: 'max', pose: ['present', 'neutral'], chart: title('WE JUDGE WEALTH', 'BY COMPARISON'), cam: mx(), cam2: ['comparison.', scr()]},
  c3g: {loc: 'studio', who: 'max', pose: ['point', 'surprised'], chart: title('NEIGHBORS OF WINNERS', 'MORE LIKELY TO GO BANKRUPT'), cam: scr(), cam2: ['Not', mx({size: 'MCU', fov: 40})]},
  c3h: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'compare'}, cam: scr()},
  c3i: {loc: 'studio', who: 'max', pose: ['shrug', 'smirk'], chart: {kind: 'compare'}, cam: mx({size: 'MCU', fov: 40, az: 20})},
  c4a: {loc: 'studio', who: 'max', pose: ['present', 'neutral'], chart: title('DEBT', 'THE "HELPFUL" FRIEND'), cam: both()},
  c4b: {loc: 'bank', who: 'sam', pose: ['cheer', 'grin'], extra: 'teller', cam: {sub: ['sam', 'teller'], size: 'MS', az: 40, el: 8, fov: 42, push: 1.04}, stick: [['buy', 'BUY NOW', 'WORRY LATER', RED], ['minimum', 'MINIMUM PAYMENT', 'LOOKS TINY', GOLD]]},
  c4c: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'debt', base: 0, steps: ['decade']}, cam: scr(), cam2: ['Depending', mx()]},
  c4d: {loc: 'living', who: 'sam', sit: true, pose: ['tired', 'tired'], cam: sm({az: -20}), stick: [['extra', 'PAYING EXTRA', 'FOR YEARS', RED]]},
  c4e: {loc: 'studio', who: 'max', pose: ['point', 'worried'], chart: title('EVERY RAISE', 'GOES TO THE PAST'), cam: mx()},
  c4f: {loc: 'studio', who: 'max', pose: ['tired', 'neutral'], chart: title('RUNNING UP', 'A DOWN ESCALATOR'), cam: both()},
  c5a: {loc: 'studio', who: 'max', pose: ['present', 'neutral'], chart: title('THE INVISIBLE LEAKS'), cam: mx()},
  c5b: {loc: 'street', who: 'sam', pose: ['present', 'happy'], extra: 'bag', cam: sm({size: 'MS', az: -25}), stick: [['coffee.', '$5 COFFEE', 'EVERY DAY', RED], ['delivery', 'DELIVERY FEE', '$7', RED], ['subscription', 'FORGOTTEN SUB', '$12 / MONTH', RED]]},
  c5c: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: title('$5 A DAY', '≈ $1,825 A YEAR'), cam: scr()},
  c5d: {loc: 'studio', who: 'max', pose: ['point', 'surprised'], chart: {kind: 'leak'}, cam: scr({push: 1.06})},
  c5e: {loc: 'studio', who: 'max', pose: ['present', 'happy'], chart: title('EVERY PURCHASE', 'HAS TWO PRICES'), cam: mx(), cam2: ['Every', scr()]},
  c5f: {loc: 'living', who: 'sam', sit: true, pose: ['present', 'neutral'], extra: 'phone', cam: sm({size: 'MCU', fov: 40, az: 15}), stick: [['test.', 'QUICK TEST', 'YOUR LAST 30 DAYS', BLUE]]},
  c5g: {loc: 'studio', who: 'max', pose: ['wink', 'wink'], chart: title('FIND 3 FORGOTTEN BUYS'), cam: mx({size: 'MCU', fov: 40})},
  c6a: {loc: 'studio', who: 'max', pose: ['think', 'neutral'], chart: {kind: 'bugs', base: -1}, cam: both()},
  c6b: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'bugs', base: -1, steps: ['number']}, cam: scr()},
  c6c: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'bugs', base: 0, steps: ['number']}, cam: scr(), cam2: ['But', mx()]},
  c6d: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'bugs', base: 1, steps: ['number']}, cam: scr()},
  c6e: {loc: 'studio', who: 'max', pose: ['present', 'happy'], chart: {kind: 'bugs', base: 2}, cam: mx()},
  c7a: {loc: 'studio', who: 'max', pose: ['present', 'grin'], chart: {kind: 'moves', base: -1}, cam: both()},
  c7b: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'moves', base: -1, steps: ['One,']}, cam: scr()},
  c7c: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'moves', base: 0, steps: ['Two,']}, cam: scr(), stick: [['Save', 'SAVE MORE TOMORROW', 'THALER & BENARTZI, 2004', BLUE]]},
  c7d: {loc: 'studio', who: 'max', pose: ['present', 'happy'], extra: 'jar', chart: {kind: 'moves', base: 1}, cam: mx({az: -20}), stick: [['half', 'EVERY RAISE', '50% SAVE · 50% ENJOY', GREEN]]},
  c7e: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'moves', base: 1, steps: ['Three,']}, cam: scr()},
  c7f: {loc: 'studio', who: 'max', pose: ['point', 'neutral'], chart: {kind: 'moves', base: 2, steps: ['Four,']}, cam: scr(), stick: [['hours.', 'WAIT 72 HOURS', '', GOLD]]},
  c7g: {loc: 'studio', who: 'max', pose: ['point', 'happy'], chart: {kind: 'moves', base: 3, steps: ['Five,']}, cam: scr(), cam2: ["That's", mx()]},
  e1: {loc: 'studio', who: 'max', pose: ['present', 'neutral'], chart: title('SAM: SAME SALARY', 'TWO PATHS'), cam: both()},
  e2: {loc: 'street', who: 'sam', pose: ['tired', 'sad'], extra: 'car', cam: {sub: ['sam', 'pos:3.6,0.8,9.3,2.2'], size: 'FS', az: -20, el: 8, fov: 50, push: 1.02}, stick: [['nothing.', 'PATH 1', 'OWNS ALMOST NOTHING', RED]]},
  e3: {loc: 'living', who: 'sam', sit: true, pose: ['cheer', 'grin'], cam: sm({az: 15}), stick: [['grow.', 'PATH 2', 'A REAL CUSHION', GREEN]]},
  e4: {loc: 'studio', who: 'max', pose: ['point', 'happy'], chart: {kind: 'paths'}, cam: scr({push: 1.06}), cam2: ['It', mx({size: 'MCU', fov: 40})]},
  e5: {loc: 'studio', who: 'max', pose: ['present', 'happy'], chart: title('WHICH LEAK', 'ARE YOU FIXING FIRST?'), cam: mx()},
  e6: {loc: 'studio', who: 'max', pose: ['cheer', 'grin'], pose2: ["I'm", ['wave', 'happy']], chart: title('SUBSCRIBE', 'NEXT: HOW RICH PEOPLE THINK'), cam: both()},
};

export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: Loc; chart: ChartState; phone: V3 | null; bag: V3 | null; stickers: Sticker[]};

/** chart step = base + number of the listed words already spoken (each one found after the previous) */
function stepAt(shot: string, base: number, words: string[], lf: number) {
  let step = base, from = 0;
  for (const wd of words) { const t = findAfter(shot, wd, from); if (t < 0) break; from = t + 1; if (lf >= t) step++; }
  return step;
}
import {WORDS_REAL} from './timeline';
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%']/g, '');
/** frame (into the shot) of the first `word` at or after frame `from` */
function findAfter(shot: string, word: string, from: number) {
  const a = SHOT_REAL[shot]; const w = WORDS_REAL.find((q) => q[1] >= a + from / 30 - 0.01 && norm(q[0]) === norm(word)); return w ? Math.round((w[1] - a) * 30) : -1;
}

// marks
export const MAX_P: V3 = [-2.0, 0, -301.6];
const SAM_SIT: V3 = [400.9, 0, -1.1], SAM_LIV: V3 = [399.7, 0, -0.9], SAM_STREET: V3 = [1.6, 0, 10.9], SAM_OFFICE: V3 = [599.4, 0, -0.35], SAM_BANK: V3 = [498.4, 0, -0.45], SAM_HOOD: V3 = [300.5, 0, 4.9];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], sh = SHOTS[s.name];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10.0, nStoryCars: 0, loc: sh.loc, chart: {kind: 'blank', k: 0}, phone: null, bag: null, stickers: []};
  const dur = s.len;
  if (sh.chart) { const k = sh.chart.kind; st.chart = {kind: k, text: sh.chart.text, sub: sh.chart.sub, k: k === 'title' ? cl(lf / 12) : cl(lf / Math.max(30, dur * 0.85)), step: stepAt(s.name, sh.chart.base ?? 0, sh.chart.steps ?? [], lf)}; }
  else st.chart = {kind: 'blank', k: 0};
  let pose: [ActName, Expr] = sh.pose ?? ['idle', 'neutral'];
  if (sh.pose2) { const t2 = findAfter(s.name, sh.pose2[0], 0); if (t2 >= 0 && lf >= t2 - 4) pose = sh.pose2[1]; }
  const talk = sh.who === 'max';
  const where: Record<Loc, V3> = {studio: MAX_P, living: sh.sit ? SAM_SIT : SAM_LIV, office: SAM_OFFICE, bank: SAM_BANK, hood: SAM_HOOD, street: SAM_STREET};
  if (sh.who === 'max') P.push({who: 'maxhost', p: MAX_P, act: pose[0], expr: pose[1], talk, gaze: 'cam'});
  if (sh.who === 'sam') P.push({who: 'sam', p: where[sh.loc], act: pose[0], expr: pose[1], sit: sh.sit && sh.loc === 'living', gaze: sh.extra === 'phone' ? undefined : 'cam'});
  const sam = where[sh.loc];
  if (sh.extra === 'phone') st.phone = [sam[0] + 0.14, sh.sit ? 0.78 : 0.72, sam[2] + 0.25];
  if (sh.extra === 'bag') st.bag = [sam[0] + 0.24, 0.32, sam[2] + 0.18];
  if (sh.extra === 'car') st.cars.push({p: [3.6, 0, 9.3], ry: 0, col: '#c8432a'});
  if (sh.extra === 'boss') P.push({who: 'prez', p: [600.0, 0, -2.1], ...seq(lf, [[0, 'present', 'happy']]), gaze: SAM_OFFICE});
  if (sh.extra === 'teller') P.push({who: 'teller', p: [498.4, 0, -1.85], ...seq(lf, [[0, 'present', 'happy']]), gaze: SAM_BANK});
  if (sh.extra === 'neighbor') { st.cars.push({p: [308.6, 0, 2.6], ry: 0, col: '#2f4f6a'}); P.push({who: 'nb2', p: [307.0, 0, 5.0], ...seq(lf, [[0, 'proud', 'grin']])}); P.push({who: 'nb1', p: [302.0, 0, 4.9], ...seq(lf, [[0, 'cheer', 'grin']])}); }
  for (const [wd, text, sub, col] of sh.stick ?? []) { const t = findAfter(s.name, wd, 0); if (t >= 0 && lf >= t - 3) st.stickers.push({t: (lf - t + 3) / 30, text, sub, col}); }
  autoGaze(P, []);
  return st;
}
