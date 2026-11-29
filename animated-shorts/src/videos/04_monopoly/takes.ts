// 04_monopoly camera: one take per beat; boards are framed from above (el 45-55), people from the open side of each room (az 0).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const BOARD = 'pos:0,0.6,-300.6,0.5';
export const TAKES: Take[] = [
  {name: 'hook', why: 'her board on the table, her straight to the lens', keys: [
    K(R.hook, ['lizzie', BOARD], 'MS', 0, 12, 42, {push: 1.05})]},
  {name: 'hook2', why: 'hard cut: the man who stole it, money raining', keys: [
    K(R.hook2, 'darrow', 'MS', 0, 5, 42, {push: 1.06})]},
  {name: 'draw', why: 'the board draws itself, the camera circles it', keys: [
    K(R.draw, BOARD, 'FS', 20, 55, 40),
    K(T('draw', 'railroads'), BOARD, 'FS', -40, 45, 40, {move: 'arc', dur: 1.2}),
    K(T('draw', '"Go'), ['lizzie', 'pos:0,0.6,-300.6,0.4'], 'MS', 0, 15, 42, {move: 'arc', dur: 0.6})]},
  {name: 'point', why: 'one player takes all the money, the others go broke', keys: [
    K(R.point, ['man', 'woman', 'kid'], 'FS', 0, 14, 46, {push: 1.04}),
    K(T('point', 'broke'), ['woman', 'kid'], 'MS', -15, 6, 42, {move: 'arc', dur: 0.6})]},
  {name: 'warn', why: 'her warning, to the lens', keys: [K(R.warn, 'lizzie', 'MCU', 0, 3, 40, {push: 1.07})]},
  {name: 'patent', why: 'the patent pops up beside her', keys: [K(R.patent, ['lizzie', 'pos:0.35,1.0,-301.2,0.45'], 'MS', 0, 4, 42, {push: 1.05})]},
  {name: 'copies', why: 'people draw their own boards; rise over the table', keys: [
    K(R.copies, ['youngman', 'youngwoman', 'kid'], 'FS', 0, 16, 46),
    K(T('copies', 'colleges'), 'pos:0,0.6,-300.5,0.6', 'FS', 0, 50, 46, {move: 'dolly', dur: 0.7})]},
  {name: 'parker', why: 'Parker Brothers: stamp NOT INTERESTED', keys: [
    K(R.parker, ['banker', 'pos:40,0.6,-301.3,0.4'], 'MS', 0, 10, 42),
    K(T('parker', 'not'), 'pos:40,0.7,-301.3,0.5', 'FS', 0, 30, 40, {move: 'arc', dur: 0.3})]},
  {name: 'later', why: 'thirty years later: Darrow at the friends table, eyeing the board', keys: [
    K(R.later, ['man', 'woman', 'darrow'], 'FS', 0, 12, 46),
    K(T('later', 'homemade'), 'darrow', 'MCU', 0, 4, 40, {move: 'arc', dur: 0.6})]},
  {name: 'home', why: 'at home he redraws it; push over the board as MONOPOLY appears', keys: [
    K(R.home, ['darrow', 'pos:80,0.6,-300.6,0.45'], 'MS', 10, 12, 42),
    K(T('home', 'calls'), 'pos:80,0.6,-300.5,0.6', 'FS', 0, 50, 40, {move: 'arc', dur: 0.6})]},
  {name: 'sell', why: 'the sale at Parker Brothers', keys: [K(R.sell, ['darrow', 'banker'], 'MS', 0, 5, 42, {push: 1.04})]},
  {name: 'rich', why: 'Darrow rich: money rain', keys: [K(R.rich, 'darrow', 'MS', 0, 6, 46, {push: 1.05})]},
  {name: 'lizzie', why: 'Lizzie alone; the $500 cheque', keys: [
    K(R.lizzie, 'lizzie', 'MS', 0, 4, 42),
    K(T('lizzie', '$500'), ['lizzie', 'pos:0.15,0.95,-301.05,0.35'], 'MCU', 0, 3, 40, {move: 'arc', dur: 0.4})]},
  {name: 'decades', why: 'the box says Darrow while the years flip', keys: [K(R.decades, ['pos:40,0.95,-300.7,0.45', 'pos:40,2.0,-300.9,0.6'], 'FS', 0, 3, 44, {push: 1.04})]},
  {name: 'court', why: 'court: the professor holds up her 1904 patent', keys: [
    K(R.court, ['magee', 'banker'], 'FS', 0, 6, 44),
    K(T('court', 'dug'), ['magee', 'pos:39.45,1.55,-300.15,0.4'], 'MS', -5, 4, 42, {move: 'arc', dur: 0.5})]},
  {name: 'today', why: 'today: a family plays her warning; end on the board as one player bankrupts the rest', keys: [
    K(R.today, ['youngwoman', 'youngman', 'kid'], 'FS', 0, 14, 46),
    K(T('today', 'win'), 'kid', 'MCU', 0, 4, 40, {move: 'arc', dur: 0.6}),
    K(T('today', 'bankrupting'), 'pos:80,0.6,-300.6,0.5', 'FS', 0, 55, 40, {move: 'pullpush', bump: 0.15, dur: 0.8})]},
];
export const KICKS: Kick[] = [{t: T('parker', 'not'), a: 1.2, z: 0.02}, {t: T('lizzie', '$500'), a: 0.6, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
