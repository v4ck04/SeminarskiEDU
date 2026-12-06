// 12_chair camera: the one chair is the hero (push-ins), quick cuts on the three customers (job / wife / debts), across-the-street
// reverses to the Royal Salon, profile shots of the sidewalk line (seated people read best side-on), a dusk pull-back on the sign.
import {K as K0, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const K: typeof K0 = (at, sub, size, az, el, fov, o = {}) => K0(at, sub, size, az, el, fov, {track: 0, smooth: 0, ...o});
const CHAIR = 'pos:0,0.85,-350.45,0.9', GUS_SIGN = 'pos:-17.3,3.5,4.4,1.3', ROYAL_FRONT = 'pos:-15.25,3.0,20.6,2.6', LINE = 'pos:-11.6,0.9,5.8,4.8';
export const TAKES: Take[] = [
  {name: 'hook', why: 'cold open: Gus presents his ONE chair (push in on the chair)', keys: [
    K(R.hook, ['gus', CHAIR], 'FS', 15, 10, 50, {push: 1.05}),
    K(T('hook', 'one'), CHAIR, 'MS', 0, 8, 44, {move: 'pullpush', bump: 0.05, dur: 0.4})]},
  {name: 'laugh', why: 'the whole street laughs at the tiny shop', keys: [K(R.laugh, ['man', 'woman', 'butcher', 'gus'], 'FS', 0, 12, 56, {push: 1.04})]},
  {name: 'line', why: 'flash-forward: a long line of people on chairs outside', keys: [K(R.line, 'pos:-13.8,0.6,5.75,1.5', 'FS', -60, 10, 50, {push: 1.04})]},
  {name: 'year', why: '1934: Gus walks to the tiniest shop on Main Street', keys: [
    K(R.year, 'pos:-14.2,1,5.8,3.4', 'FS', 10, 10, 54),
    K(T('year', 'tiniest'), ['gus', GUS_SIGN], 'FS', 15, 4, 52, {move: 'pan', dur: 0.5})]},
  {name: 'royal', why: 'right across: the Royal Salon', keys: [K(R.royal, ['royal', ROYAL_FRONT], 'FS', 180, 16, 52, {push: 1.04})]},
  {name: 'eight', why: 'eight shiny chairs, eight barbers, fast and cheap', keys: [
    K(R.eight, 'pos:-2.8,0.8,-400.6,2.2', 'FS', 10, 10, 50),
    K(T('eight', 'barbers'), 'pos:2.8,0.8,-400.6,2.2', 'FS', -10, 10, 50, {move: 'pan', dur: 0.4}),
    K(T('eight', 'Fast'), 'royal', 'MS', -20, 6, 44, {move: 'arc', dur: 0.4})]},
  {name: 'gus', why: 'Gus had one old leather chair', keys: [K(R.gus, ['gus', CHAIR], 'MS', 25, 10, 46, {push: 1.06})]},
  {name: 'rule', why: 'one rule: one customer at a time', keys: [
    K(R.rule, 'gus', 'MS', -15, 5, 44),
    K(T('rule', 'customer'), ['oldman', 'gus'], 'FS', 0, 8, 48, {move: 'pullpush', bump: 0.04, dur: 0.4})]},
  {name: 'people', why: 'people laughed (from across the street)', keys: [K(R.people, ['royal', 'barb1', 'barb2'], 'FS', 180, 22, 54, {push: 1.04})]},
  {name: 'starve', why: '"one chair? you\'ll starve by Christmas!"', keys: [K(R.starve, 'royal', 'MS', 175, 6, 42, {push: 1.05})]},
  {name: 'talk', why: 'every man in that chair started talking', keys: [K(R.talk, ['youngman', 'gus'], 'MS', 10, 6, 46, {push: 1.04})]},
  {name: 'job', why: 'about his job', keys: [K(R.job, 'mailman', 'MCU', -15, 6, 42)]},
  {name: 'wife', why: 'his wife', keys: [K(R.wife, 'farmer', 'MCU', -25, 6, 42)]},
  {name: 'debts', why: 'his debts', keys: [K(R.debts, 'man', 'MCU', -10, 6, 42)]},
  {name: 'listen', why: 'Gus just listened and kept cutting', keys: [
    K(R.listen, 'gus', 'MCU', 25, 6, 42),
    K(T('listen', 'cutting'), ['man', 'gus'], 'MS', 0, 6, 46, {move: 'pullpush', bump: 0.04, dur: 0.4})]},
  {name: 'walk', why: 'out with a good haircut and a lighter heart', keys: [K(R.walk, 'pos:-15,1,5.6,3.4', 'FS', 0, 10, 54, {push: 1.03})]},
  {name: 'word', why: 'word spread', keys: [K(R.word, ['woman', 'youngwoman'], 'MS', 0, 8, 48, {push: 1.05})]},
  {name: 'grew', why: 'the line grew', keys: [K(R.grew, 'pos:-12.0,0.9,5.7,3.6', 'FS', 25, 10, 54, {push: 1.04})]},
  {name: 'chairs', why: 'people brought their own chairs (profile: real seated poses)', keys: [
    K(R.chairs, 'pos:-13.3,0.55,5.75,1.2', 'FS', -35, 10, 46),
    K(T('chairs', 'wait'), 'pos:-8.3,0.7,5.75,1.4', 'FS', -5, 8, 46, {move: 'pan', dur: 0.5})]},
  {name: 'checkers', why: 'they played checkers', keys: [K(R.checkers, 'pos:-8.9,0.6,6.6,1.15', 'MS', 0, 16, 46, {push: 1.05})]},
  {name: 'friends', why: 'neighbours who never spoke became friends', keys: [K(R.friends, 'pos:-8.9,0.75,6.6,1.15', 'MS', 15, 10, 46, {push: 1.04})]},
  {name: 'cut', why: 'the Royal cut its prices in half', keys: [K(R.cut, ['royal', 'pos:-15.25,1.75,21.7,1.6'], 'FS', 180, 16, 50, {push: 1.04})]},
  {name: 'nobody', why: 'nobody came: barbers slumped in their own chairs', keys: [K(R.nobody, 'pos:-1.4,0.8,-400.6,2.4', 'FS', 15, 10, 50, {push: 1.03})]},
  {name: 'evening', why: 'one evening the Royal\'s owner walks in and sits in Gus\'s chair', keys: [
    K(R.evening, 'pos:-0.9,1.0,-349.4,2.2', 'FS', 10, 8, 50),
    K(T('evening', 'sat'), ['royal', 'gus'], 'MS', 0, 6, 46, {move: 'pullpush', bump: 0.04, dur: 0.4})]},
  {name: 'secret', why: '"what\'s your secret?"', keys: [K(R.secret, 'royal', 'MCU', -15, 6, 40)]},
  {name: 'smiled', why: 'Gus smiled', keys: [K(R.smiled, 'gus', 'MCU', 20, 4, 40, {push: 1.05})]},
  {name: 'sell', why: '"you sell haircuts. I sell an hour of being heard."', keys: [
    K(R.sell, ['royal', 'gus'], 'MS', 0, 5, 46),
    K(T('sell', 'I'), 'gus', 'MCU', 20, 4, 40, {move: 'arc', dur: 0.4})]},
  {name: 'sign', why: 'dusk: the sign still reads ONE CHAIR · NO HURRY; pull back to the line', keys: [
    K(R.sign, GUS_SIGN, 'MS', 0, -4, 40, {push: 1.05}),
    K(T('sign', 'One'), ['gus', 'pos:-14.2,1.6,5.4,4.2'], 'FS', -10, 12, 58, {move: 'pullpush', bump: 0.05, dur: 0.6})]},
];
export const KICKS: Kick[] = [{t: T('hook', 'one'), a: 0.5, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
