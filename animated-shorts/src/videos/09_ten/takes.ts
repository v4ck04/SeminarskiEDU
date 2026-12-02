// 09_ten camera: the bill is the hero - a close insert every time it changes hands, tracking runs between the shops,
// a new picture every ~1.2 s, the end on the PAID board + a wink (loops to the bill on the counter).
import {K as K0, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
/** keys never smooth the subject across a cut (the staging jumps between places) */
const K: typeof K0 = (at, sub, size, az, el, fov, o = {}) => K0(at, sub, size, az, el, fov, {track: 0, smooth: 0, ...o});
const BILL = 'pos:40.7,0.93,-201.45,0.22';
const FIVE = ['hotelier', 'butcher', 'farmer', 'feedman', 'mabel'];
const run = (name: string, at: number, who: string, az: number, why: string): Take => ({name, why, keys: [K(at, who, 'MS', az, 6, 46, {track: 2})]});
export const TAKES: Take[] = [
  {name: 'hook', why: 'cold open: one bill on the counter', keys: [K(R.hook, BILL, 'MS', 0, 50, 38, {push: 1.1})]},
  {name: 'hook_b', why: 'the whole town stares at it', keys: [K(T('hook', 'debt'), FIVE, 'FS', 0, 16, 58, {push: 1.03})]},
  {name: 'hook_c', why: 'nobody earned a cent: shrug', keys: [K(T('hook', 'nobody'), 'hotelier', 'MCU', 30, 18, 40, {push: 1.05})]},
  {name: 'town', why: 'Dustville: a sand street at noon, a tumbleweed', keys: [K(R.town, 'pos:32,2.2,6,4.5', 'FS', -25, 18, 54, {push: 1.04})]},
  {name: 'town_b', why: 'the town board: DUSTVILLE 1933', keys: [K(T('town', '1933'), 'pos:2.6,0.9,4.85,0.45', 'MS', -10, 4, 40, {push: 1.06})]},
  {name: 'owes', why: 'everyone owes everyone: a ring of pointing fingers', keys: [
    K(R.owes, FIVE, 'FS', 0, 14, 60),
    K(T('owes', 'Nobody'), ['hotelier', 'butcher'], 'MS', 20, 4, 44, {move: 'arc', dur: 0.4})]},
  {name: 'stranger', why: 'a black car pulls up at the hotel, the stranger walks in', keys: [K(R.stranger, 'pos:38.5,1,8.6,2.6', 'FS', -30, 8, 50, {push: 1.03})]},
  {name: 'desk', why: 'at the front desk', keys: [K(R.desk, ['stranger', 'hotelier'], 'MS', 25, 8, 50)]},
  {name: 'desk_b', why: 'SLAP: the bill on the counter', keys: [K(T('desk', 'slaps'), BILL, 'MS', -60, 45, 38, {push: 1.08})]},
  {name: 'rooms', why: '"I\'d like to see the rooms first"', keys: [K(R.rooms, 'stranger', 'MCU', 25, 3, 40, {push: 1.06})]},
  {name: 'grab', why: 'he heads for the stairs', keys: [K(R.grab, 'pos:38.4,1,-200.2,1.7', 'FS', 40, 10, 56)]},
  {name: 'grab_b', why: 'the second he is gone: the grab', keys: [
    K(T('grab', 'grabs'), BILL, 'MS', 0, 30, 40),
    K(T('grab', 'ten'), 'hotelier', 'MS', 60, 6, 44, {move: 'arc', dur: 0.4})]},
  run('butcher', R.butcher, 'hotelier', -60, 'he runs down the sand street with the bill'),
  {name: 'butcher_b', why: 'the butcher shop: pays for last month\'s meat', keys: [
    K(R.butcher2 - 0.03, ['butcher', 'hotelier'], 'MS', 25, 8, 50),
    K(T('butcher2', 'pay'), 'pos:120.3,1.0,-200.95,0.4', 'MS', 25, 15, 42, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  run('farmer', R.farmer, 'butcher', -60, 'the butcher runs it on'),
  {name: 'farmer_b', why: 'the farm: for the pig', keys: [
    K(R.farmer2, ['farmer', 'butcher', 'pos:1.8,0.4,-200.8,0.6'], 'FS', 20, 12, 54),
    K(T('farmer2', 'pig'), 'pos:1.8,0.4,-200.8,0.5', 'MS', 30, 15, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  run('feed', R.feed, 'farmer', -120, 'the farmer runs it on'),
  {name: 'feed_b', why: 'the feed store: for the grain', keys: [
    K(R.feed2, ['feedman', 'farmer'], 'MS', 20, 8, 50),
    K(T('feed2', 'grain'), 'pos:157.7,0.6,-202.2,0.7', 'MS', 20, 10, 42, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  run('mabel', R.mabel, 'feedman', 60, 'the feed man runs it on'),
  {name: 'mabel_b', why: 'Mabel the seamstress: for the suit', keys: [
    K(R.mabel2, ['mabel', 'feedman'], 'MS', 40, 8, 50),
    K(T('mabel2', 'suit'), 'pos:201.8,1.15,-202,0.4', 'MS', -20, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'back', why: 'and Mabel? she owes the hotel', keys: [K(R.back, 'mabel', 'MCU', 15, 3, 40, {push: 1.06})]},
  run('back_b', R.back2, 'mabel', -60, 'Mabel runs back to the hotel'),
  {name: 'lands', why: 'the bill lands back on the counter', keys: [
    K(R.lands, ['mabel', 'hotelier'], 'MS', 40, 8, 50),
    K(T('lands', 'lands'), BILL, 'MS', -60, 45, 38, {move: 'pullpush', bump: 0.05, dur: 0.3})]},
  {name: 'lands_b', why: 'just in time: the stranger is back at the stairs (low angle)', keys: [K(T('lands', 'just'), 'stranger', 'MS', 40, 2, 42, {push: 1.05})]},
  {name: 'down', why: 'he walks down: "the rooms are too small"', keys: [
    K(R.down, 'stranger', 'FS', -30, 8, 50, {track: 3}),
    K(T('down', 'says'), ['stranger', 'hotelier'], 'MS', 30, 6, 46, {move: 'arc', dur: 0.4})]},
  {name: 'leaves', why: 'he picks up his ten', keys: [K(R.leaves, BILL, 'MS', -20, 50, 38, {push: 1.06})]},
  {name: 'leaves_b', why: 'the wink', keys: [K(T('leaves', 'his'), 'stranger', 'MCU', 20, 3, 40, {push: 1.05})]},
  {name: 'leaves_c', why: 'and leaves town: the black car drives off', keys: [K(R.leaves2, 'pos:34,1,9.3,3', 'FS', 20, 10, 52, {push: 1.0})]},
  {name: 'nobody', why: 'nobody sold anything: they look at each other', keys: [
    K(R.nobody, FIVE, 'FS', 0, 16, 58),
    K(T('nobody', 'Nobody', 2), 'hotelier', 'MCU', 0, 35, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'night', why: 'that night: Dustville under the moon', keys: [K(R.night, 'pos:32,2.2,6,4', 'FS', -20, 12, 56, {push: 1.04})]},
  {name: 'night_b', why: 'every IOU on the board turns PAID', keys: [K(R.night2, 'pos:44.42,1.9,-199.8,0.85', 'MS', -90, 0, 40, {push: 1.06})]},
  {name: 'night_c', why: 'nobody owed a dime: the hotelier winks', keys: [K(T('night2', 'dime') - 0.3, 'hotelier', 'MCU', -40, 3, 40, {push: 1.05})]},
];
export const KICKS: Kick[] = [{t: T('desk', 'slaps'), a: 0.9, z: 0.015}, {t: T('lands', 'lands'), a: 0.9, z: 0.015}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
