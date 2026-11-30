// 07_junk camera: zoom-in pushes into details (check amount, stamp, phone) that cut on the word, zoom-outs (pullpush) that
// reveal the reaction, dips to black on place / time changes (set.tsx DIPS), a whip on "jail".
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const CK = 'pos:301.35,0.85,4.97,0.34', AMT = 'pos:301.53,0.86,4.97,0.12', STAMP = 'pos:301.14,0.8,4.97,0.11', CAL = 'pos:398.4,1.75,-2.88,0.42';
const COUNTER = 'pos:498.4,0.82,-0.95,0.34';
export const TAKES: Take[] = [
  {name: 'atm', why: 'the strange act first: he feeds a junk check to the ATM, zoom out to the people watching', keys: [
    K(R.atm, 'pat', 'MS', 35, 4, 40, {push: 1.08}),
    K(T('atm', 'as'), ['pat', 'nb1', 'nb2', 'nb3'], 'FS', 10, 8, 48, {move: 'pullpush', bump: 0.08, dur: 0.5})]},
  {name: 'mailbox', why: 'his mailbox: the junk envelope', keys: [K(R.mailbox, ['pat', 'pos:301.6,1.3,4.2,0.4'], 'FS', 20, 6, 46, {push: 1.12})]},
  {name: 'check', why: 'the flashy check, zoom into the amount', keys: [
    K(R.check, CK, 'MS', 0, 4, 40, {push: 1.04}),
    K(T('check', '$95,093'), AMT, 'MS', 0, 2, 38, {move: 'pullpush', bump: 0.04, dur: 0.35, push: 1.1})]},
  {name: 'stamp', why: 'zoom on NON-NEGOTIABLE, then out to his smirk', keys: [
    K(R.stamp, STAMP, 'MS', 0, 2, 38, {push: 1.12}),
    K(T('stamp', 'corner'), 'pat', 'MCU', 15, 3, 40, {move: 'pullpush', bump: 0.06, dur: 0.35})]},
  {name: 'trash', why: 'most people: into the trash', keys: [K(R.trash, ['nb1', 'pos:290.8,0.8,4,0.4'], 'MS', 25, 8, 44, {push: 1.06})]},
  {name: 'trash_b', why: 'and the next one', keys: [K(T('trash', 'toss'), ['nb2', 'pos:292.4,0.8,4,0.4'], 'MS', -20, 8, 44, {push: 1.06})]},
  {name: 'trash_c', why: 'and the next one', keys: [K(T('trash', 'into'), ['nb3', 'pos:308.4,0.8,4,0.4'], 'MS', 20, 10, 44, {push: 1.06})]},
  {name: 'sign', why: 'instead: he signs the back', keys: [
    K(R.sign, CK, 'MS', 0, 6, 40, {push: 1.1}),
    K(T('sign', 'back'), 'pat', 'MS', 20, 4, 42, {move: 'pullpush', bump: 0.06, dur: 0.35})]},
  {name: 'deposit', why: 'into the ATM slot, then he walks off laughing', keys: [
    K(R.deposit, 'pos:201.8,0.8,0.35,0.32', 'MS', 20, 6, 40, {push: 1.08}),
    K(T('deposit', 'laughed'), 'pat', 'FS', -30, 6, 46, {move: 'arc', dur: 0.6, track: 4})]},
  {name: 'later', why: 'four days later: the calendar flips', keys: [K(R.later, CAL, 'MS', 0, 0, 40, {push: 1.12})]},
  {name: 'phone', why: 'the balance: zoom into the phone, out to his face', keys: [
    K(R.phone, 'pat', 'MS', 20, 6, 42),
    K(T('phone', 'balance'), 'pos:401.02,0.85,-0.72,0.13', 'MS', 0, 6, 40, {move: 'pullpush', bump: 0.04, dur: 0.35}),
    K(T('phone', 'nearly'), 'pat', 'MCU', 15, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.3})]},
  {name: 'cashed', why: 'the phone on the floor: DEPOSIT, zoom out to him fainted', keys: [
    K(R.cashed, 'pos:401.2,0.02,-0.35,0.16', 'MS', 10, 55, 40, {push: 1.1}),
    K(T('cashed', 'real'), ['pat', 'pos:401.2,0.02,-0.35,0.16'], 'FS', 20, 20, 46, {move: 'pullpush', bump: 0.05, dur: 0.4})]},
  {name: 'bag', why: 'he walks into the bank with a huge empty bag', keys: [K(R.bag, 'pat', 'FS', 30, 6, 46, {track: 4})]},
  {name: 'teller', why: 'the teller stacks every bundle; insert on the cash', keys: [
    K(R.teller, ['pat', 'teller'], 'MS', 60, 8, 46),
    K(T('teller', '$95,093'), 'pos:498.4,0.85,-1.15,0.36', 'MS', -60, 35, 40, {move: 'arc', dur: 0.4})]},
  {name: 'vault', why: 'into the vault, the wheel spins shut', keys: [K(R.vault, ['pat', 'pos:502.6,1.15,-3.32,1.1'], 'FS', -25, 6, 48, {push: 1.05})]},
  {name: 'office', why: 'weeks later: the president finds the blunder', keys: [
    K(R.office, 'prez', 'MS', 0, 6, 42, {push: 1.06}),
    K(T('office', 'noticed'), 'pos:600.2,0.9,-1.65,0.3', 'MS', 0, 4, 38, {move: 'pullpush', bump: 0.04, dur: 0.35}),
    K(T('office', 'blunder'), 'prez', 'MCU', 10, 3, 40, {move: 'pullpush', bump: 0.05, dur: 0.3})]},
  {name: 'lawyers', why: 'the lawyers march in with the lawsuit; whip to the president on "jail"', keys: [
    K(R.lawyers, ['prez', 'lawyer1', 'lawyer2'], 'FS', 0, 10, 50, {push: 1.04}),
    K(T('lawyers', 'threatening'), 'pos:599.3,0.85,-0.05,0.32', 'MS', 10, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'jail', why: 'hard cut: the president on "jail"', keys: [K(T('lawyers', 'jail'), 'prez', 'MCU', 0, 6, 26, {push: 1.08})]},
  {name: 'home', why: 'the question: he sits calm at home', keys: [K(R.home, 'pat', 'MS', -20, 6, 42, {push: 1.1})]},
  {name: 'deadline', why: 'the bank missed its own deadline', keys: [
    K(R.deadline, ['pat', CAL], 'MS', 15, 6, 46),
    K(T('deadline', 'deadline'), 'pos:399.25,1.72,-2.92,0.45', 'MS', 0, 2, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'sorry', why: 'all he wanted: a polite apology', keys: [K(R.sorry, 'pat', 'MS', 0, 4, 42, {push: 1.08})]},
  {name: 'letter', why: 'months later: the apology arrives', keys: [
    K(R.letter, ['pat', 'mailman'], 'FS', 20, 6, 46),
    K(T('letter', 'apologized'), 'pos:301.3,0.85,4.85,0.32', 'MS', 0, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.35})]},
  {name: 'return', why: 'every penny back on the counter', keys: [K(R.return, ['pat', 'teller'], 'MS', 45, 8, 46, {push: 1.05})]},
  {name: 'write', why: 'his own check: zoom down onto the scribble', keys: [
    K(R.write, 'pat', 'MS', 30, 6, 42),
    K(T('write', 'scribbled'), COUNTER, 'MS', 70, 42, 40, {move: 'pullpush', bump: 0.05, dur: 0.4})]},
  {name: 'paid', why: 'PAID again: zoom out to his wink', keys: [
    K(R.paid, COUNTER, 'MS', 70, 42, 40, {push: 1.06}),
    K(T('paid', 'again'), 'pat', 'MCU', 20, 4, 40, {move: 'pullpush', bump: 0.05, dur: 0.3})]},
];
export const KICKS: Kick[] = [{t: T('paid', 'cashed') + 0.2, a: 0.8, z: 0.015}, {t: T('phone', 'fainted') + 0.3, a: 0.6, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
