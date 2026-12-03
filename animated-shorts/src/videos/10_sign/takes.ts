// 10_sign camera: the misspelled sign is the hero (push-ins + low angles), quick cuts on the three critics, a flash on the photo,
// the snowy Christmas pull-back to the giant banner at the end.
import {K as K0, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const K: typeof K0 = (at, sub, size, az, el, fov, o = {}) => K0(at, sub, size, az, el, fov, {track: 0, smooth: 0, ...o});
const LEO_SIGN = 'pos:-6.85,3.62,4.34,2.4', GRANT_SIGN = 'pos:0,3.7,4.32,2.2', HOLLIS = 'pos:6.85,3.62,4.34,2.4', BANNER = 'pos:0,5.9,4.4,5.4';
export const TAKES: Take[] = [
  {name: 'hook', why: 'cold open: the whole street laughing at Leo\'s sign', keys: [K(R.hook, 'pos:-7.4,2.2,6.2,3.0', 'FS', 15, 15, 56, {push: 1.05})]},
  {name: 'hook2', why: 'flash-forward: snow, Leo under a banner over all three stores', keys: [
    K(R.hook2, 'leo', 'MS', 0, 4, 42),
    K(T('hook2', 'stores'), ['leo', 'pos:0,5.2,4.4,3.5'], 'FS', 0, 12, 60, {move: 'pullpush', bump: 0.06, dur: 0.5})]},
  {name: 'town', why: 'Maple Falls, 1936: Main Street in the morning sun', keys: [K(R.town, 'pos:0,2.6,6,5', 'FS', -15, 20, 56, {push: 1.04})]},
  {name: 'three', why: 'three general stores: Hollis, Grant\'s, and the smallest, Leo\'s', keys: [
    K(R.three, HOLLIS, 'MS', 0, 4, 46),
    K(T('three', 'general'), GRANT_SIGN, 'MS', 0, 4, 46, {move: 'pan', dur: 0.5}),
    K(T('three', "Leo's"), ['leo', LEO_SIGN], 'FS', 25, 6, 48, {move: 'pan', dur: 0.5})]},
  {name: 'morning', why: 'one morning: Leo puts up a new sign (low angle)', keys: [
    K(R.morning, 'leo', 'MS', 20, 4, 42),
    K(T('morning', 'sign'), ['leo', 'pos:-6.85,3.62,4.34,2.2'], 'FS', 25, 0, 48, {move: 'pullpush', bump: 0.05, dur: 0.45})]},
  {name: 'sign', why: 'GENRAL STOR. CHEEP PRISES. in close-up', keys: [
    K(R.sign, 'pos:-6.85,3.62,4.34,1.0', 'MS', 25, -4, 38, {push: 1.06}),
    K(T('sign', 'Cheap'), 'pos:-6.85,3.4,4.34,0.8', 'MS', 30, -4, 36, {move: 'arc', dur: 0.35})]},
  {name: 'noon', why: 'by noon the whole town is pointing', keys: [K(R.noon, ['woman', 'man', 'oldman', 'shopper2', 'kid', 'grandma'], 'FS', 0, 10, 56, {push: 1.03})]},
  {name: 'teacher', why: 'the schoolteacher marches in', keys: [K(R.teacher, 'teacher', 'MS', 120, 12, 42, {push: 1.05})]},
  {name: 'wife', why: 'the mayor\'s wife', keys: [K(R.wife, 'mayorwife', 'MS', 120, 12, 42, {push: 1.05})]},
  {name: 'preacher', why: 'even the preacher; then Leo smiling', keys: [
    K(R.preacher, 'preacher', 'MS', 30, 6, 42),
    K(T('preacher', 'wrong'), 'leo', 'MCU', 0, 25, 42, {move: 'pullpush', bump: 0.05, dur: 0.4})]},
  {name: 'leo', why: 'Leo thanks every single one (from behind the counter)', keys: [
    K(R.leo, ['leo', 'teacher', 'mayorwife', 'preacher'], 'FS', 150, 15, 52),
    K(T('leo', 'thanked'), 'leo', 'MCU', 180, 5, 40, {move: 'arc', dur: 0.4})]},
  {name: 'coffee', why: 'coffee on the counter: "since you\'re here..."', keys: [
    K(R.coffee, 'pos:-2.4,1.15,1.55,0.35', 'MS', 20, 25, 40, {push: 1.06}),
    K(T('coffee', 'since'), 'leo', 'MCU', 180, 4, 40, {move: 'arc', dur: 0.4}),
    K(T('coffee', 'coffee'), 'pos:-2.1,1.15,1.6,0.35', 'MS', 0, 30, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'did', why: 'they all did: coffee, bags, laughter', keys: [K(R.did, ['teacher', 'mayorwife', 'preacher'], 'MS', 170, 18, 52, {push: 1.04})]},
  {name: 'paper', why: 'the Gazette: the press rolls, the flash, the front page', keys: [
    K(R.paper, 'pos:-1.8,1.5,-251.2,1.4', 'MS', 20, 6, 48),
    K(T('paper', 'photo'), ['reporter', 'pos:1.18,0.78,-250.48,0.35'], 'MS', 10, 4, 44, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'cars', why: 'cars from three towns over park on Main Street', keys: [
    K(R.cars, 'pos:-17,1,9.3,4', 'FS', 30, 18, 58, {push: 1.03}),
    K(T('cars', 'laugh'), ['youngwoman', 'shopper', 'man'], 'FS', 0, 8, 52, {move: 'arc', dur: 0.5})]},
  {name: 'bags', why: 'every one leaves with a full bag', keys: [
    K(R.bags, 'pos:-6.0,1,6.3,2.4', 'FS', 15, 28, 54, {push: 1.04}),
    K(T('bags', 'full'), 'youngwoman', 'MS', -30, 6, 42, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'rival', why: 'Mr. Grant hires a painter: the perfect sign', keys: [
    K(R.rival, 'grant', 'MS', -20, 4, 42),
    K(T('rival', 'painter'), ['painter', 'pos:1.6,1.6,4.6,1.2'], 'FS', 20, 0, 48, {move: 'arc', dur: 0.4}),
    K(T('rival', 'perfect'), GRANT_SIGN, 'MS', 0, -4, 44, {move: 'pullpush', bump: 0.05, dur: 0.4})]},
  {name: 'nobody', why: 'nobody looks: an empty pavement at Grant\'s, a queue at Leo\'s', keys: [
    K(R.nobody, 'pos:-3.6,1,5.8,4.2', 'FS', 0, 20, 60),
    K(T('nobody', 'looked'), 'grant', 'MCU', 10, 3, 40, {move: 'arc', dur: 0.35})]},
  {name: 'xmas', why: 'Christmas: snow, lights, the keys change hands', keys: [
    K(R.xmas, 'pos:0,3,5.5,4', 'FS', 0, 15, 58, {push: 1.03}),
    K(T('xmas', 'bought'), ['leo', 'grant', 'grocer2'], 'MS', 0, 6, 48, {move: 'pullpush', bump: 0.05, dur: 0.4})]},
  {name: 'final', why: 'and the new sign over all three?', keys: [K(R.final, 'pos:0,4,4.4,4', 'FS', 0, 20, 60, {push: 1.04})]},
  {name: 'end', why: 'LEO\'S · BIGER AND BETER; the wink (loops to the laughing street)', keys: [
    K(R.end, BANNER, 'FS', 0, 25, 62, {push: 1.04}),
    K(T('end', 'better'), 'leo', 'MCU', 0, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
];
export const KICKS: Kick[] = [{t: T('morning', 'sign'), a: 0.6, z: 0.01}, {t: T('rival', 'perfect'), a: 0.5, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: T('paper', 'photo'), a: 0.85}];
