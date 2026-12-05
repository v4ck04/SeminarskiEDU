// 11_money camera: generated from the SHOTS table in stage.ts (a cut on every shot, an optional second key on a word).
import {K as K0, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R, WORDS_REAL} from './timeline';
import {SHOTS, type Cam} from './stage';
export const PROPS: Props = {};
const K = (at: number, c: Cam, o: object = {}) => K0(at, c.sub, c.size, c.az, c.el, c.fov, {track: 0, smooth: 0, push: c.push ?? 1.0, ...o});
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%']/g, '');
const wordT = (shot: string, w: string) => { const a = R[shot]; const q = WORDS_REAL.find((x) => x[1] >= a - 0.01 && norm(x[0]) === norm(w)); return q ? q[1] : -1; };
export const TAKES: Take[] = [];
for (const [n, s] of Object.entries(SHOTS)) {
  if (s.cam2) { const t2 = wordT(n, s.cam2[0]); TAKES.push({name: n, why: n, keys: [K(R[n], s.cam)]}); if (t2 > R[n]) TAKES.push({name: n + '_b', why: n + ' second angle', keys: [K(t2, s.cam2[1])]}); }
  else TAKES.push({name: n, why: n, keys: [K(R[n], s.cam)]});
}
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
