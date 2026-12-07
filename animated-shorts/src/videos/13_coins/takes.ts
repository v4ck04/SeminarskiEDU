// 13_coins camera: hook = close on the coins crashing onto the glass, then the laughing manager; quiet, slower shots for the intern;
// the racing wall clock for "3 hours"; a low hero angle on the suit in the morning door light; a slow push on the old manager at the end.
import {K as K0, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const K: typeof K0 = (at, sub, size, az, el, fov, o = {}) => K0(at, sub, size, az, el, fov, {track: 0, smooth: 0, ...o});
const HEAP = 'pos:-0.1,0.6,-449.95,0.55', FLOOR = 'pos:0.2,0.4,-448.75,1.25', CLOCK = 'pos:-2.6,2.45,-453.5,0.5', DOOR = 'pos:-5.2,1.1,-448.2,1.6', WALK = 'pos:-3.4,0.9,-449.6,2.4';
export const TAKES: Take[] = [
  {name: 'hook', why: 'cold open: a bucket of coins crashes onto the glass desk; the manager laughs', keys: [
    K(R.hook, [HEAP, 'eli'], 'FS', 25, 20, 42, {push: 1.06}),
    K(T('hook', 'walked'), 'mgr', 'MCU', -10, 6, 42, {move: 'pullpush', bump: 0.04, dur: 0.3})]},
  {name: 'bucket', why: 'wide: the old janitor, the heap of coins, the whole showroom staring', keys: [K(R.bucket, ['eli', 'mgr', 'bankerbare', 'intern'], 'FS', 0, 12, 54, {push: 1.04})]},
  {name: 'out', why: '"We don\'t count change here, old man. Get out."', keys: [
    K(R.out, 'mgr', 'MCU', -15, 5, 42),
    K(T('out', 'get'), ['mgr', 'eli'], 'MS', 20, 8, 46, {move: 'pullpush', bump: 0.05, dur: 0.3})]},
  {name: 'laugh', why: 'everyone laughing', keys: [K(R.laugh, ['bankerbare', 'lawyer2', 'mgr'], 'MS', 15, 8, 48, {push: 1.04})]},
  {name: 'except', why: 'except one young intern: he stops, puts his folder down', keys: [K(R.except, 'intern', 'MCU', -20, 4, 40, {push: 1.08})]},
  {name: 'floor', why: 'he sits on the floor among the coins and starts counting', keys: [K(R.floor, ['intern', 'eli', FLOOR], 'FS', 0, 14, 50)]},
  {name: 'hours', why: '3 HOURS LATER: the wall clock races', keys: [K(R.hours, CLOCK, 'FS', 0, 0, 36, {push: 1.1})]},
  {name: 'coin', why: 'every single coin: stacks growing between them', keys: [K(R.coin, ['intern', 'eli', FLOOR], 'FS', 0, 24, 46, {push: 1.05})]},
  {name: 'savings', why: '20 years of savings: they laugh together', keys: [K(R.savings, ['intern', 'eli'], 'MS', 10, 8, 44, {push: 1.05})]},
  {name: 'morning', why: 'next morning: the door swings open into sunlight; the manager with his coffee', keys: [
    K(R.morning, DOOR, 'FS', 65, 6, 50),
    K(T('morning', 'came'), ['elisuit', DOOR], 'FS', 60, 2, 46, {move: 'pan', dur: 0.4})]},
  {name: 'suit', why: 'in a suit (low hero angle) - the cup drops and smashes', keys: [
    K(R.suit, 'elisuit', 'MS', 35, 3, 42),
    K(T('suit', 'suit') + 0.15, 'mgr', 'MCU', -5, 8, 42, {move: 'pullpush', bump: 0.05, dur: 0.2})]},
  {name: 'car', why: 'he walks past the display cars: not here for a car', keys: [K(R.car, ['elisuit', 'lawyer1', WALK], 'FS', 20, 10, 54)]},
  {name: 'dealer', why: 'the bill of sale on the glass: he bought the dealership', keys: [
    K(R.dealer, ['elisuit', 'lawyer1', 'mgr'], 'MS', 0, 14, 48),
    K(T('dealer', 'dealership'), 'mgr', 'MCU', 10, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.3})]},
  {name: 'intern', why: 'and the intern who helped him?', keys: [K(R.intern, ['intern', 'elisuit'], 'MS', -15, 6, 46, {push: 1.04})]},
  {name: 'office', why: 'the keys and the gold MANAGER plaque', keys: [
    K(R.office, ['intern', 'elisuit'], 'MS', 10, 6, 44),
    K(T('office', 'office'), 'intern', 'MCU', 0, 4, 40, {move: 'arc', dur: 0.4})]},
  {name: 'part2', why: 'the old manager slowly unpins his badge... follow for part 2', keys: [K(R.part2, 'mgr', 'MCU', 0, 2, 38, {push: 1.12})]},
];
export const KICKS: Kick[] = [{t: T('suit', 'suit') + 0.3, a: 0.6, z: 0.012}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
