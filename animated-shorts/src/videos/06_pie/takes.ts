// 06_pie camera: a new picture every ~1.2-1.5 s (hard cuts between takes, one move inside most takes); the end mirrors the hook.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const SL = 'pos:-1.45,0.62,5.45,0.45', TALLY = 'pos:1.9,0.95,5.2,0.3', TIN = 'pos:0.95,0.78,-0.62,0.28', DOOR = 'pos:13.25,1.25,21.9,0.7', WALL = 'pos:0,1.85,-2.08,1.5';
export const TAKES: Take[] = [
  // ---- hook: she gives pie away, points at the sign ----
  {name: 'hook', why: 'cold open on the strange act: a pie handed over for nothing', keys: [K(R.hook, ['baker', 'woman'], 'MS', 20, 4, 40, {push: 1.06})]},
  {name: 'hook_b', why: 'she points: everyone walks off with pie', keys: [
    K(T('hook', 'told'), ['baker', 'woman'], 'FS', -10, 8, 50, {push: 1.03})]},
  {name: 'hook_c', why: 'the slate: PAY TOMORROW', keys: [K(T('hook', 'pay'), SL, 'MS', -12, 2, 38, {push: 1.06})]},
  // ---- the town ----
  {name: 'town', why: 'Millbrook from above, closed shops', keys: [
    K(R.town, 'pos:0,1.6,6,3.5', 'FS', 0, 35, 56, {push: 1.04}),
    K(T('town', '1931'), 'pos:2.6,0.9,4.85,0.45', 'MS', -15, 4, 40, {move: 'arc', dur: 0.4})]},
  {name: 'town_b', why: 'nobody has money: empty pockets', keys: [K(T('town', 'Nobody'), 'man', 'MS', 12, 4, 40, {push: 1.06})]},
  {name: 'bank', why: 'not even the bank: across the street, the banker in his door', keys: [
    K(R.bank, 'pos:13.25,3.0,21.8,2.6', 'FS', 180, 10, 50),
    K(T('bank', 'bank'), 'banker', 'MS', 185, 4, 40, {move: 'pullpush', bump: 0.08, dur: 0.35})]},
  // ---- the sign ----
  {name: 'sign', why: 'Rosa sets out the slate', keys: [
    K(R.sign, 'baker', 'MS', 15, 4, 40),
    K(T('sign', 'sign'), ['baker', SL], 'MS', -12, 6, 44, {move: 'arc', dur: 0.45})]},
  {name: 'sign_b', why: 'her bakery: the whole front', keys: [K(T('sign', 'bakery'), 'pos:0,2.2,4.6,3.2', 'FS', 0, 6, 48, {push: 1.04})]},
  {name: 'sign_c', why: 'PIE TODAY - PAY TOMORROW in close-up, then Rosa proud', keys: [
    K(T('sign', 'Pie'), SL, 'MS', 8, 2, 38, {push: 1.08}),
    K(T('sign', 'tomorrow'), ['baker', SL], 'MS', -8, 5, 42, {move: 'pullpush', bump: 0.08, dur: 0.4})]},
  // ---- the banker laughs ----
  {name: 'banker', why: 'across the street: the banker sees the sign and laughs', keys: [
    K(R.banker, 'pos:13.6,1.2,20.6,3', 'FS', 188, 8, 46),
    K(T('banker', 'laughs'), 'banker', 'MS', 180, 4, 40, {move: 'pullpush', bump: 0.1, dur: 0.4})]},
  {name: 'banker_cig', why: 'the cigar drops', keys: [K(T('banker', 'drops'), 'pos:14.35,0.35,20.5,0.5', 'MS', 205, 22, 40, {push: 1.05})]},
  {name: 'banker_lady', why: '"Lady, tomorrow never pays"', keys: [K(T('banker', 'Lady'), 'banker', 'MCU', 175, 3, 38, {push: 1.06})]},
  {name: 'banker_rosa', why: 'reverse: Rosa unimpressed', keys: [K(T('banker', 'tomorrow'), 'baker', 'MCU', 8, 3, 40, {push: 1.05})]},
  // ---- day one ----
  {name: 'day1', why: 'the tally slate: DAY 1, the pie count climbs', keys: [K(R.day1, TALLY, 'MS', 0, 6, 38, {push: 1.06})]},
  {name: 'day1_b', why: 'pies walk out the door', keys: [K(T('day1', 'pies'), 'pos:1.6,0.7,6.6,3', 'FS', 15, 10, 48, {push: 1.04})]},
  {name: 'day1_c', why: 'zero cents: Rosa shrugs', keys: [K(T('day1', 'zero'), ['baker', TALLY], 'MS', -12, 4, 42, {push: 1.04})]},
  // ---- day two (inside) ----
  {name: 'day2', why: 'inside, day two: the counter', keys: [K(R.day2, 'baker', 'MS', 15, 10, 46, {push: 1.04})]},
  {name: 'day2_f', why: 'a farmer brings a dime', keys: [
    K(T('day2', 'farmer'), 'man', 'MS', 60, 4, 42),
    K(T('day2', 'dime'), 'pos:0.2,0.85,-0.3,0.7', 'MS', -50, 30, 40, {move: 'arc', dur: 0.35})]},
  {name: 'day2_t', why: 'then a teacher', keys: [K(T('day2', 'teacher'), 'teacher', 'MS', -45, 4, 42, {push: 1.05})]},
  {name: 'day2_k', why: 'then a kid with a jar: pennies pour into the tin', keys: [
    K(T('day2', 'kid'), 'kid', 'MS', 35, -2, 42),
    K(T('day2', 'pennies'), TIN, 'MS', 15, 30, 40, {move: 'arc', dur: 0.35})]},
  // ---- Friday ----
  {name: 'friday', why: 'a queue to pay back, then the slate: HALF', keys: [
    K(R.friday, 'pos:4.4,0.8,5.9,3', 'FS', -25, 16, 54, {push: 1.04}),
    K(T('friday', 'half'), TALLY, 'MS', 0, 6, 38, {move: 'pullpush', bump: 0.08, dur: 0.35})]},
  {name: 'goods', why: 'the other half pays in kind', keys: [K(R.goods, ['baker', 'grandma', 'mechanic', 'rancher'], 'FS', 0, 12, 52, {push: 1.03})]},
  {name: 'goods_e', why: 'eggs', keys: [K(T('goods', 'eggs'), 'pos:-0.75,0.85,-0.55,0.3', 'MS', -70, 25, 38, {push: 1.05})]},
  {name: 'goods_f', why: 'flour', keys: [K(T('goods', 'flour'), 'pos:0.05,0.9,-0.6,0.3', 'MS', 75, 25, 38, {push: 1.05})]},
  {name: 'goods_w', why: 'firewood', keys: [K(T('goods', 'firewood'), ['rancher', 'pos:1.65,0.85,-0.62,0.3'], 'MS', 20, 10, 54, {push: 1.04})]},
  // ---- the crash ----
  {name: 'monday', why: 'Monday 9:00 on the street clock', keys: [K(R.monday, 'pos:10.6,3.42,7.75,0.5', 'MS', 0, -6, 40, {push: 1.05})]},
  {name: 'monday_b', why: 'the town waits at the bank door', keys: [K(T('monday', 'bank'), ['woman', 'man', 'teacher', 'oldman', 'cop'], 'FS', 180, 8, 50, {push: 1.03})]},
  {name: 'monday_c', why: 'chains on the doors', keys: [K(T('monday', 'Chains'), DOOR, 'MS', 180, 2, 38, {push: 1.08})]},
  {name: 'monday_d', why: 'everyone\'s savings: faces turn, crane up on "gone"', keys: [
    K(T('monday', "Everyone's"), ['woman', 'man', 'grandma', 'kid'], 'MS', 185, 2, 44),
    K(T('monday', 'gone'), 'pos:13.25,1,20,3.5', 'FS', 180, 30, 54, {move: 'pullpush', bump: 0.06, dur: 0.5})]},
  {name: 'where', why: 'the question, on Rosa', keys: [K(R.where, 'baker', 'MS', 0, 4, 40, {push: 1.08})]},
  {name: 'where_b', why: 'the crowd turns toward the bakery', keys: [K(T('where', 'money'), ['woman', 'man', 'teacher', 'oldman'], 'FS', 180, 6, 46, {push: 1.03})]},
  {name: 'where_c', why: 'can\'t trust a bank: the chained door', keys: [K(T('where', 'trust'), DOOR, 'MS', 172, 4, 40, {push: 1.06})]},
  // ---- the pie tin bank ----
  {name: 'tin', why: 'the answer: a pie tin full of coins', keys: [K(R.tin, TIN, 'MS', 10, 35, 38, {push: 1.08})]},
  {name: 'tin_b', why: 'behind Rosa\'s counter', keys: [K(T('tin', 'behind'), 'baker', 'MS', 0, 10, 42, {push: 1.04})]},
  {name: 'tin_c', why: 'every name, every coin: the chalk wall fills', keys: [
    K(T('tin', 'Every'), WALL, 'FS', 0, 2, 44),
    K(T('tin', 'coin'), 'pos:0.3,0.8,-0.3,0.6', 'MS', -20, 20, 40, {move: 'arc', dur: 0.35}),
    K(T('tin', 'chalked'), ['baker', 'pos:0,1.85,-2.08,1.2'], 'MS', 0, 8, 50, {move: 'pullpush', bump: 0.06, dur: 0.45})]},
  // ---- one year later ----
  {name: 'later', why: 'the banker shuffles across, hat in hand, the street watches', keys: [
    K(R.later, 'bankerbare', 'FS', 20, 6, 46, {track: 4}),
    K(T('later', 'shuffles'), 'bankerbare', 'MS', -30, 4, 42, {move: 'arc', dur: 0.5, track: 4}),
    K(T('later', 'bakery'), ['bankerbare', 'pos:0,2.2,4.6,2'], 'FS', 10, 6, 48, {move: 'pullpush', bump: 0.06, dur: 0.4})]},
  {name: 'hat', why: 'hat in hand, then his face: he needs a loan', keys: [
    K(R.hat, 'pos:-0.28,0.6,0.52,0.3', 'MS', 0, 4, 38),
    K(T('hat', 'needs'), 'bankerbare', 'MCU', 15, 2, 40, {move: 'arc', dur: 0.4})]},
  {name: 'slide', why: 'side two-shot, the pie slides across', keys: [
    K(R.slide, ['baker', 'bankerbare'], 'MS', 40, 8, 58),
    K(T('slide', 'pie'), 'pos:-0.1,0.8,-0.6,0.35', 'MS', 60, 18, 40, {move: 'arc', dur: 0.4})]},
  {name: 'slide_end', why: '"Pay tomorrow": the wink, the hook again', keys: [K(T('slide', 'Pay'), 'baker', 'MCU', 25, 4, 40, {push: 1.06})]},
];
export const KICKS: Kick[] = [{t: T('monday', 'Chains'), a: 1.0, z: 0.02}, {t: T('banker', 'drops'), a: 0.5, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
