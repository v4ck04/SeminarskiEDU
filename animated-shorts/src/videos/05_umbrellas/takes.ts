// 05_umbrellas camera: ~2 keys per beat (a move every ~1.5 s), hard cuts on place changes, the end frames the hook again (loop).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T, W} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const at = (shot: string, word: string, df = 0, n = 1) => R[shot] + (W(shot, word) + df) / 30 + (n > 1 ? 0 : 0);
export const TAKES: Take[] = [
  {name: 'hook', why: 'the strange action first: Eli in the sun under an umbrella, then the laughing street', keys: [
    K(R.hook, 'youngman', 'MS', 15, 6, 42, {push: 1.06}),
    K(T('hook', 'town'), ['youngman', 'man', 'shopper2', 'oldman'], 'FS', 0, 10, 48, {move: 'pullpush', bump: 0.1, dur: 0.9})]},
  {name: 'dry', why: 'town sign + tumbleweed, then the cracked street and the dead pump', keys: [
    K(R.dry, 'pos:-21.5,1.6,7.3,1.6', 'FS', 15, 8, 44),
    K(T('dry', 'Cracked'), 'pos:-3.2,0.3,9.4,1.4', 'FS', 0, 38, 44, {move: 'pullpush', bump: 0.1, dur: 0.7}),
    K(T('dry', 'dead'), 'pos:-3.2,0.8,7.55,0.8', 'FS', 20, 6, 40, {move: 'arc', dur: 0.5})]},
  {name: 'lastrain', why: 'the station sign', keys: [K(R.lastrain, 'pos:17.5,1.9,7.3,0.9', 'FS', 0, 2, 40, {push: 1.08})]},
  {name: 'sign', why: 'Eli hangs his sign; tilt up as it pops', keys: [
    K(R.sign, 'youngman', 'MS', 0, 4, 42),
    K(T('sign', "Eli's"), 'pos:0,3.7,4.27,2.1', 'FS', 0, -8, 48, {move: 'pan', dur: 0.5})]},
  {name: 'laugh', why: 'the street laughs at Hatch store', keys: [K(R.laugh, ['grocer1', 'man', 'baker', 'paperboy'], 'FS', 0, 7, 46, {push: 1.04})]},
  {name: 'sheriff', why: 'the sheriff line, then the two of them', keys: [
    K(R.sheriff, 'rancher', 'MCU', -15, 3, 40, {push: 1.06}),
    K(T('sheriff', 'dust'), ['rancher', 'youngman'], 'MS', 10, 4, 42, {move: 'pullpush', bump: 0.1, dur: 0.6})]},
  {name: 'weeks', why: 'week boards; he sags', keys: [
    K(R.weeks, ['youngman', 'pos:-1.9,1.55,4.35,0.5'], 'MS', 0, 4, 50),
    K(T('weeks', 'Week', 2), 'youngman', 'MCU', 0, 3, 40, {move: 'arc', dur: 0.5})]},
  {name: 'noon', why: 'the clock at noon, whip to Eli reading under his umbrella', keys: [
    K(R.noon, 'pos:10.6,3.42,7.75,0.5', 'MS', 0, -6, 40),
    K(T('noon', 'Eli'), 'youngman', 'MS', 20, 8, 44, {move: 'whip', dur: 0.4})]},
  {name: 'faint', why: 'the woman at the bus stop, the thermometer hits 112', keys: [
    K(R.faint, ['woman', 'pos:-10.45,1.45,7.85,0.5'], 'MS', 15, 4, 42),
    K(T('faint', '112'), 'pos:-10.45,1.45,7.85,0.55', 'MS', 10, 2, 40, {move: 'arc', dur: 0.4})]},
  {name: 'shade', why: 'Eli opens an umbrella over her', keys: [
    K(R.shade, ['woman', 'youngman'], 'FS', 10, 8, 44),
    K(T('shade', 'opens'), ['woman', 'pos:-9.2,1.75,7.35,0.6'], 'MS', 5, 10, 44, {move: 'arc', dur: 0.6})]},
  {name: 'buys', why: 'she buys one', keys: [K(R.buys, ['woman', 'youngman'], 'MS', 0, 5, 46, {push: 1.0})]},
  {name: 'buys_b', why: 'not for rain, for shade: she walks off in the shade past a sweating neighbour', keys: [
    K(at('buys', 'Not', -5), 'woman', 'FS', -25, 6, 46, {track: 0, push: 1.02})]},
  {name: 'grow', why: 'growth in threes: sister, mailman, the whole choir', keys: [
    K(R.grow, 'shopper', 'MS', 0, 4, 42),
    K(T('grow', 'mailman'), ['shopper', 'cop'], 'FS', 0, 6, 44, {move: 'pullpush', bump: 0.1, dur: 0.6}),
    K(T('grow', 'church'), 'pos:0.4,1.2,6.9,3.0', 'FS', 0, 14, 48, {move: 'pullpush', bump: 0.1, dur: 0.8})]},
  {name: 'hatch', why: 'Hatch orders 500 black umbrellas, half price', keys: [
    K(R.hatch, 'grocer1', 'MCU', 10, 3, 40, {push: 1.05}),
    K(T('hatch', 'orders'), ['grocer1', 'pos:6.9,0.4,5.9,1.0'], 'FS', 0, 8, 44, {move: 'pullpush', bump: 0.1, dur: 0.6}),
    K(T('hatch', 'Half'), 'pos:8.6,1.6,6.3,0.7', 'MS', -10, 2, 40, {move: 'arc', dur: 0.4})]},
  {name: 'paint', why: 'Eli paints his umbrella white', keys: [K(R.paint, ['youngman', 'pos:0.25,1.0,5.65,0.6'], 'MS', 10, 6, 42, {push: 1.05})]},
  {name: 'compare', why: 'black cooks you, white bounces the sun', keys: [
    K(R.compare, 'man', 'MS', -10, 4, 42),
    K(T('compare', 'White'), 'youngwoman', 'MS', 10, 4, 42, {move: 'arc', dur: 0.5})]},
  {name: 'friday', why: 'the whole town walks under white, from above', keys: [K(R.friday, 'pos:0,1.5,7,6', 'FS', 0, 40, 52, {push: 1.04})]},
  {name: 'stuck', why: 'Hatch and his heap of black umbrellas', keys: [K(R.stuck, ['grocer1', 'pos:6.9,0.4,5.9,1.0'], 'FS', 0, 6, 44, {push: 1.03})]},
  {name: 'storm', why: 'night, thunder: Hatch cheers', keys: [
    K(R.storm, 'grocer1', 'MS', 0, 4, 42),
    K(T('storm', 'thunder'), 'grocer1', 'MCU', 0, 3, 40, {move: 'arc', dur: 0.3})]},
  {name: 'eleven', why: 'the clock: eleven minutes; whip to Hatch shocked', keys: [
    K(R.eleven, 'pos:10.6,3.42,7.75,0.5', 'MS', 0, -6, 40),
    K(T('eleven', 'lasted'), ['grocer1', 'man'], 'FS', 0, 6, 56, {move: 'arc', dur: 0.4})]},
  {name: 'end', why: 'back where we started: Eli under his (now white) umbrella = loop', keys: [
    K(R.end, ['youngman', 'woman'], 'FS', 0, 8, 50),
    K(T('end', 'richest'), 'youngman', 'MS', 15, 6, 42, {move: 'arc', dur: 0.7})]},
];
export const KICKS: Kick[] = [{t: T('storm', 'thunder'), a: 1.4, z: 0.02}, {t: T('hatch', 'Half'), a: 0.6, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: T('storm', 'thunder'), a: 0.9}, {t: T('storm', 'thunder') + 0.25, a: 0.5}];
