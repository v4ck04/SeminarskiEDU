// 08_house camera: a new picture every ~1.3 s; push-ins on details (sign, gavel, drip, brick, deed, map), pull-outs on reactions.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const SIGN = 'pos:3.2,1.25,-144.75,0.45', HOUSE = 'pos:0,3.4,-149.6,4.4', MAP = 'pos:159.4,0.75,-150.9,0.6', BRICK = 'pos:161.2,0.95,-152.7,0.3';
export const TAKES: Take[] = [
  {name: 'hook', why: 'cold open: a man pays one dollar for the ugliest house', keys: [
    K(R.hook, 'walter', 'MS', 25, 4, 40, {push: 1.06}),
    K(T('hook', 'town'), ['walter', 'auct', HOUSE], 'FS', 0, 8, 54, {move: 'pullpush', bump: 0.06, dur: 0.5})]},
  {name: 'hook_b', why: 'the sign flips to SOLD $1', keys: [K(T('hook', 'dollar'), SIGN, 'MS', -10, 4, 38, {push: 1.08})]},
  {name: 'laugh', why: 'the whole town laughs', keys: [K(R.laugh, ['woman', 'man', 'shopper2', 'oldman', 'grocer1'], 'FS', 0, 10, 56, {push: 1.04})]},
  {name: 'town', why: 'Pinecrest, 1934: Main Street from above, then the town board', keys: [
    K(R.town, 'pos:0,2,5,5', 'FS', -20, 24, 54, {push: 1.04}),
    K(T('town', '1934'), 'pos:2.6,0.9,4.85,0.45', 'MS', -10, 4, 40, {move: 'arc', dur: 0.4})]},
  {name: 'roof', why: 'the roof leaks: light shaft + drip into the bucket', keys: [K(R.roof, 'pos:80.6,1.3,-150.6,1.3', 'MS', 10, 4, 50, {push: 1.06})]},
  {name: 'stairs', why: 'the stairs scream: cracked steps shaking', keys: [K(R.stairs, 'pos:40.2,1.6,-151.2,2.2', 'FS', 25, 8, 52, {push: 1.05})]},
  {name: 'cursed', why: 'the cursed house under a grey sky, then the neighbours who swear it', keys: [
    K(R.cursed, HOUSE, 'FS', 0, 6, 54, {push: 1.04})]},
  {name: 'cursed_b', why: 'the neighbours swear it is cursed', keys: [K(T('cursed', 'place'), ['grandma', 'oldman'], 'MS', 180, 6, 58, {push: 1.04})]},
  {name: 'auction', why: 'the auctioneer asks; nobody raises a hand', keys: [
    K(R.auction, ['auct', 'pos:-1.2,1.0,-146.55,0.5'], 'MS', 60, 8, 42, {push: 1.04})]},
  {name: 'auction_b', why: 'reverse: nobody raises a hand', keys: [K(T('auction', 'nobody'), ['grandma', 'oldman'], 'MS', 155, 10, 60, {push: 1.03})]},
  {name: 'sold', why: 'the gavel', keys: [K(R.sold, 'pos:-0.9,1.0,-146.55,0.35', 'MS', 60, 10, 38, {push: 1.06})]},
  {name: 'sold_b', why: 'SOLD $1', keys: [K(T('sold', 'dollar'), SIGN, 'MS', 10, 4, 38, {push: 1.08})]},
  {name: 'sold_c', why: 'to Walter, the broke mailman', keys: [K(T('sold', 'Walter'), 'walter', 'MCU', 0, 3, 40, {push: 1.06})]},
  {name: 'bets', why: 'the betting board in town, then the bettors', keys: [
    K(R.bets, 'pos:-2.1,1.1,5.65,0.5', 'MS', 10, 2, 40, {push: 1.05}),
    K(T('bets', 'Most'), ['man', 'woman', 'grocer1'], 'FS', 0, 6, 46, {move: 'pullpush', bump: 0.05, dur: 0.4})]},
  {name: 'night1', why: 'night one: moon window, Walter in bed', keys: [
    K(R.night1, 'pos:121.6,1.9,-152.9,0.7', 'MS', -20, -4, 40),
    K(T('night1', 'floor'), 'walter', 'MS', 10, 4, 44, {move: 'pan', dur: 0.4})]},
  {name: 'night1_b', why: 'the floor creaks: eyes wide', keys: [K(T('night1', 'creaked'), 'walter', 'MCU', 0, 3, 40, {push: 1.1})]},
  {name: 'night2', why: 'night two: the pipes howl', keys: [
    K(R.night2, 'pos:160,2.4,-152.75,1.6', 'MS', 10, -8, 46, {push: 1.06}),
    K(T('night2', 'howled'), 'pos:157.5,1.6,-152.75,0.6', 'MS', 20, 0, 40, {move: 'arc', dur: 0.4})]},
  {name: 'night3', why: 'night three: down to the basement with a candle', keys: [
    K(R.night3, 'walter', 'FS', -30, 6, 48, {track: 4}),
    K(T('night3', 'reason'), ['walter', BRICK], 'MS', 30, 6, 46, {move: 'arc', dur: 0.5})]},
  {name: 'brick', why: 'the loose brick slides out', keys: [K(R.brick, BRICK, 'MS', 15, 4, 38, {push: 1.1})]},
  {name: 'box', why: 'a rusty tin box from the hole', keys: [K(R.box, ['walter', 'pos:161.25,0.65,-151.78,0.25'], 'MS', 20, 6, 42, {push: 1.05})]},
  {name: 'deeds', why: 'inside: papers, then his face: deeds', keys: [
    K(R.deeds, 'pos:159.85,0.82,-150.8,0.25', 'MS', 10, 35, 40, {push: 1.06}),
    K(T('deeds', 'Deeds'), 'walter', 'MCU', 15, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'map', why: 'the map of Main Street: the empty lots fill in red', keys: [
    K(R.map, 'walter', 'MS', -25, 8, 42),
    K(T('map', 'bought'), 'pos:159.4,0.75,-150.9,0.5', 'MS', 90, 35, 56, {move: 'pullpush', bump: 0.05, dur: 0.4}),
    K(T('map', 'soul'), ['walter', MAP], 'MS', 20, 25, 48, {move: 'arc', dur: 0.5})]},
  {name: 'valid', why: 'OWNER: WALTER stamps the map, Walter cheers', keys: [
    K(R.valid, 'pos:159.4,0.75,-150.9,0.5', 'MS', 90, 35, 56, {push: 1.05}),
    K(T('valid', 'Walter'), 'walter', 'MCU', 0, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'bank', why: 'the bank wants the lots', keys: [K(R.bank, ['banker', 'banker2'], 'MS', 0, 4, 44, {push: 1.05})]},
  {name: 'mayor', why: 'the mayor wants the lots', keys: [K(R.mayor, 'mayor', 'MS', -10, 4, 42, {push: 1.06})]},
  {name: 'rent', why: 'golden hour: the laughers queue to pay rent', keys: [
    K(R.rent, ['walter', 'woman'], 'FS', 10, 8, 60)]},
  {name: 'rent_b', why: 'the coins pile up', keys: [K(T('rent', 'paid'), 'pos:1.45,0.25,-146.1,0.3', 'MS', 10, 35, 40, {push: 1.06})]},
  {name: 'never', why: 'he never moved out: on his porch chair', keys: [K(R.never, 'walter', 'MS', 20, 4, 42, {push: 1.06})]},
  {name: 'fixed', why: 'he fixes the stairs', keys: [
    K(R.fixed, 'walter', 'MS', 30, 6, 44),
    K(T('fixed', 'finally'), 'pos:40.2,1.6,-151.2,2.2', 'FS', 25, 8, 52, {move: 'pullpush', bump: 0.05, dur: 0.4})]},
  {name: 'end', why: 'not bad for one dollar: pull back to the house in gold (loops to the hook)', keys: [
    K(R.end, 'walter', 'MS', 0, 4, 42),
    K(T('end', 'one'), ['walter', HOUSE], 'FS', 0, 10, 54, {move: 'pullpush', bump: 0.05, dur: 0.5})]},
];
export const KICKS: Kick[] = [{t: T('sold', 'Sold'), a: 0.9, z: 0.015}, {t: T('night2', 'howled'), a: 0.8, z: 0.012}, {t: T('valid', 'house') + 0.1, a: 0.7, z: 0.012}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
