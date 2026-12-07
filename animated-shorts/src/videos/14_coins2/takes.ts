// 13_coins part 2 camera: a fast recap (three flashes + a freeze), calm frontal office two-shots, a hard close on THE SAME BUCKET,
// a quick montage of the ex-manager's new jobs, the jar at the door, the floor-counting echo of part 1, the old man behind the glass.
import {K as K0, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const K: typeof K0 = (at, sub, size, az, el, fov, o = {}) => K0(at, sub, size, az, el, fov, {track: 0, smooth: 0, ...o});
const HEAP = 'pos:-0.1,0.6,-449.95,0.55', FLOOR = 'pos:0.2,0.4,-448.75,1.25', DESKO = 'pos:1.0,0.65,-458.25,0.5', BUCKETD = 'pos:0.98,0.68,-458.25,0.34', DOOR = 'pos:-5.2,1.1,-448.2,1.6', WIN = 'pos:-5.6,1.2,-445.4,1.0';
const BUCKETC = 'pos:-1.7,0.3,-453.0,0.6';
export const TAKES: Take[] = [
  {name: 'hook', why: 'recap of part 1: the pour, the counting, the cup... freeze on the manager', keys: [
    K(R.hook, [HEAP, 'eli'], 'FS', 25, 20, 42),
    K(14 / 30, ['intern', 'eli', FLOOR], 'FS', 0, 18, 46),
    K(28 / 30, 'mgr', 'MCU', -5, 6, 42),
    K(44 / 30, 'mgr', 'CU', 0, 3, 38, {move: 'pullpush', bump: 0.06, dur: 0.15})]},
  {name: 'now', why: 'the office: the old man behind the desk, the ex-manager walks in with his box', keys: [K(R.now, ['elisuit', 'mgr'], 'FS', -6, 26, 50, {push: 1.03})]},
  {name: 'sure', why: 'sure he would be fired: sweating, holding his box', keys: [K(R.sure, 'mgr', 'MCU', -15, 4, 40, {push: 1.06})]},
  {name: 'smiled', why: 'the old man smiles and slides something across the desk', keys: [
    K(R.smiled, 'elisuit', 'MCU', 10, 4, 40),
    K(T('smiled', 'slid') - 0.1, ['elisuit', DESKO], 'MS', 10, 16, 46, {move: 'pullpush', bump: 0.04, dur: 0.3})]},
  {name: 'bucket', why: 'THE SAME BUCKET (+ an INTERN badge)', keys: [K(R.bucket, BUCKETD, 'FS', -75, 20, 36, {push: 1.08})]},
  {name: 'notfired', why: '"You start tomorrow... as the new intern."', keys: [
    K(R.notfired, 'elisuit', 'MCU', 10, 4, 40),
    K(T('notfired', 'new') - 0.2, 'mgr', 'MCU', -10, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.25})]},
  {name: 'windows', why: 'he washed windows', keys: [K(R.windows, ['mgri', WIN], 'MS', 50, 6, 44, {push: 1.04})]},
  {name: 'coffee', why: 'carried coffee', keys: [K(R.coffee, ['mgri', 'bankerbare'], 'FS', 10, 10, 50)]},
  {name: 'boss', why: 'the people he used to boss around laugh at him', keys: [
    K(R.boss, 'mgri', 'MS', -15, 6, 44),
    K(T('boss', 'now'), ['mgri', 'bankerbare', 'lawyer2'], 'FS', 10, 10, 50, {move: 'pullpush', bump: 0.04, dur: 0.3})]},
  {name: 'mother', why: 'a mother walks in with a glass jar of coins', keys: [
    K(R.mother, DOOR, 'FS', 65, 6, 50),
    K(T('mother', 'with'), ['mom', 'kid'], 'MS', 40, 4, 44, {move: 'pan', dur: 0.35})]},
  {name: 'laughed', why: 'everyone laughed, like he once did; his eyes go to the old bucket', keys: [
    K(R.laughed, ['bankerbare', 'lawyer2', 'shopper2'], 'MS', 15, 20, 48),
    K(T('laughed', 'just'), 'mgri', 'MCU', 15, 4, 40),
    K(T('laughed', 'once'), BUCKETC, 'FS', 10, 14, 40, {push: 1.08})]},
  {name: 'floor', why: 'this time HE gets down on the floor', keys: [K(R.floor, ['mgri', 'kid', FLOOR], 'FS', 0, 14, 50)]},
  {name: 'count', why: 'counting; through the office glass the old man smiles', keys: [
    K(R.count, ['mgri', 'kid', FLOOR], 'FS', 0, 24, 46),
    K(T('count', 'counting') + 0.1, 'elisuit', 'MCU', 0, 2, 38, {move: 'pullpush', bump: 0.04, dur: 0.3})]},
  {name: 'why', why: 'why THIS dealership? the drawer, an old photo', keys: [K(R.why, 'elisuit', 'MS', 15, 8, 44, {push: 1.05})]},
  {name: 'part3', why: 'close on the faded photo', keys: [K(R.part3, 'pos:1.62,0.82,-458.45,0.22', 'FS', 30, 3, 34, {push: 1.1})]},
];
export const KICKS: Kick[] = [{t: R.bucket + 0.05, a: 0.6, z: 0.012}];
export const WHIPS: Whip[] = [{t: 14 / 30, s: 1}, {t: 28 / 30, s: -1}];
export const FLASHES: Flash[] = [{t: 44 / 30, a: 0.5}];
