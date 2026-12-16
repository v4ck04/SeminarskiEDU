import React from 'react';
import {AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from './theme';
import {BeatCtx, FPS, S, useT} from './ui';
import * as G from './graphics';
import {Chip, Kicker, Line, Pop, Zone} from './ui';

export {FPS};
export const DUR_SEC = 525.5;
export const TOTAL = Math.round(DUR_SEC * FPS);
const LEAD = 14; // preklapanje kadrova (pretapanje)

const CLIPS: Record<string, number> = {
  'beograd-dimnjak': 22.1, 'beograd-reka': 19.5, 'beograd-zgrade': 25.4, 'dalekovod-zalazak': 15.6, 'dimnjak-tamno': 42,
  'elektrana-para': 40.6, fascikle: 17.8, 'hidro-brana': 26.2, 'industrija-noc': 13.5, 'kasa-cirilica': 6, 'novac-sto': 7.9,
  'novac-svece': 16, 'novi-beograd': 67.4, penzionerka: 18.2, potpis: 9.8, prodavnica: 57.7, 'selo-zima': 18.7,
  'stub-dalekovod': 8.9, 'stub-inje': 22.5, 'ugalj-utovar': 20.9, 'ves-masina': 6.2, 'zena-zima': 20.9, 'zgrada-noc': 10,
};

type Beat = {s: number; clip: string; off?: number; scrim?: 'left' | 'center' | 'full'; src?: string; G: React.FC};

const B: Beat[] = [
  {s: 0, clip: 'novac-svece', G: G.BillHook},
  {s: 1, clip: 'dalekovod-zalazak', src: 'Izvor: zahtev EPS-a AERS-u', G: () => { const T = useT(); return <G.BigStat value={21.8} pre="+" kicker="EPS traži poskupljenje" label="struja za domaćinstva" at={T(1, 's', 1.2)} />; }},
  {s: 2, clip: 'beograd-reka', scrim: 'center', G: () => { const T = useT(); return <G.TwoSides a={['DRŽAVA', 'Neće poskupeti', T(2)]} b={['EPS', 'Bez novca ne može', T(3)]} />; }},
  {s: 4, clip: 'beograd-zgrade', G: () => { const T = useT(); return <G.Lines items={[{t: 'Ko je u pravu?', at: T(4, 's', 1.4)}, {t: 'Zašto baš sada?', at: T(4, 's', 2.9)}, {t: 'Koliki je tvoj račun?', at: T(4, 's', 5), color: C.volt}]} />; }},
  {s: 5, clip: 'industrija-noc', scrim: 'center', G: () => { const T = useT(); return <G.ThreeCols items={[['✓', 'Potvrđeno', 'dokumenti, odluke', T(5, 's', 1.5)], ['!', 'Tvrdnja', 'neko kaže', T(5, 's', 3.4)], ['?', 'Ne zna se', 'još nije poznato', T(5, 's', 4.6)]]} />; }},
  {s: 6, clip: 'fascikle', scrim: 'center', G: () => { const T = useT(); return <G.Stamp text="ODLUKA NIJE DONETA" at={T(6, 's', 1.4)} sub="Cenu odobrava AERS, Agencija za energetiku" subAt={T(7, 's', 1.5)} />; }},
  {s: 8, clip: 'potpis', src: 'Izvor: AERS, Nova.rs', G: () => { const T = useT(); return <G.Lines kicker="Početak decembra" items={[{t: 'EPS traži novu cenu', at: T(8, 's', .6)}, {t: 'za domaćinstva i male kupce', at: T(8, 's', 5), size: 52}, {t: 'prosečno +21,8%', at: T(9), color: C.volt, size: 110}]} />; }},
  {s: 10, clip: 'hidro-brana', off: 8, src: 'Izvor: zahtev EPS-a', G: () => { const T = useT(); return <G.BigStat value={41.7} pre="+" suf=" mlrd" kicker="EPS bi godišnje dobio" label="dinara više" at={T(10, 's', 3)} />; }},
  {s: 11, clip: 'fascikle', off: 6, src: 'Izvor: AERS', G: () => { const T = useT(); return <G.Deadline days="60" label="dana ima AERS da odluči" at={T(12)} head={<Line size={64}>AERS: neki troškovi su precenjeni</Line>} headAt={T(11, 's', 1)} />; }},
  {s: 13, clip: 'elektrana-para', src: 'Izvor: EPS, Novosti, B92', G: () => { const T = useT(); return <G.Reason kickerAt={T(13)} n="1" title="Cena godinama ispod tržišne" at={T(14)} detail={<Chip size={52}>EPS traži odštetu: 26 mlrd din</Chip>} detailAt={T(15, 's', 2.5)} />; }},
  {s: 16, clip: 'stub-dalekovod', src: 'Izvor: procena stručnjaka (UNA)', G: () => { const T = useT(); return <G.Pie pct={25} at={T(17)} label="Srbija uvozi skoro četvrtinu struje" sub="oko 8–9 mil. € dnevno (procena)" subAt={T(18, 's', 2.5)} />; }},
  {s: 19, clip: 'beograd-zgrade', off: 8, src: 'Izvor: EPS', G: () => { const T = useT(); return <G.Reason n="3" title="Dugovi" at={T(19)} detail={<div style={{display: 'flex', flexDirection: 'column', gap: 18}}><Line size={56} weight={700}>škole, bolnice, opštine</Line><Chip size={56}>više od 23 mlrd din</Chip></div>} detailAt={T(20, 's', 1)} />; }},
  {s: 21, clip: 'hidro-brana', scrim: 'center', G: () => { const T = useT(); return <G.Fork a="Veća cena" b="Novac od države" at={T(21, 's', 1.4)} bAt={T(21, 's', 3)} />; }},
  {s: 22, clip: 'beograd-dimnjak', src: 'Izvor: Kurir, Mondo', G: () => { const T = useT(); return <G.History at={T(23, 's', 3)} bAt={T(24)} xAt={T(24, 's', 1.6)} />; }},
  {s: 25, clip: 'industrija-noc', off: 2, src: 'Prema računici medija (Kurir)', G: () => { const T = useT(); return <G.Lines kicker="Ako bude odobreno u celosti" items={[{t: 'Najveće poskupljenje', at: T(25, 's', 4)}, {t: 'od 2000. godine', at: T(25, 's', 7), color: C.volt, size: 110}]} />; }},
  {s: 26, clip: 'dimnjak-tamno', src: 'Izvor: EPS', G: () => { const T = useT(); return <G.Lines kicker="EPS navodi i" items={[{t: 'takse na CO₂', at: T(26, 's', 4.5)}, {t: 'skuplju struju na tržištu', at: T(26, 's', 7)}]} />; }},
  {s: 27, clip: 'ugalj-utovar', src: 'Izvor: AERS', G: () => { const T = useT(); return <G.Lines items={[{t: <>Domaćinstva <span style={{color: C.volt}}>+21,8%</span></>, at: T(27, 's', 2.5), size: 84}, {t: <>Svi kupci <span style={{color: C.volt}}>+22,2%</span></>, at: T(27, 's', 6), size: 84}, {t: 'Odluka: za 30 do 60 dana', at: T(28), size: 56}]} />; }},
  {s: 29, clip: 'beograd-dimnjak', off: 10, G: () => { const T = useT(); return <G.LowerThird name="Siniša Mali" role="ministar finansija" at={T(29)} quote="Struja neće poskupeti" qAt={T(29, 's', 2.2)} />; }},
  {s: 30, clip: 'novac-svece', off: 4, src: 'Izvor: Vreme, Ministarstvo finansija', G: () => { const T = useT(); return <G.Gap at={T(30, 's', 3)} bAt={T(31, 's', 3.5)} gAt={T(32)} />; }},
  {s: 34, clip: 'beograd-reka', off: 6, G: () => { const T = useT(); return <G.Lines kicker="Skupština" items={[{t: 'Dva odbora raspravljala', at: T(34, 's', 1)}, {t: 'AERS da odluči u roku', at: T(36), color: C.volt}]} />; }},
  {s: 37, clip: 'stub-inje', scrim: 'full', G: () => { const T = useT(); return <G.Zones head="Tri zone potrošnje" headAt={T(37, 's', 2)} gAt={T(39)} bAt={T(40)} rAt={T(41)} />; }},
  {s: 42, clip: 'kasa-cirilica', src: 'Izvor: EPS, Ceneizakon', G: () => { const T = useT(); return <G.PriceStack at={T(42)} bAt={T(42, 's', 2.4)} rAt={T(43)} />; }},
  {s: 44, clip: 'beograd-zgrade', off: 14, G: () => { const T = useT(); return <G.Lines kicker="Računica" items={[{t: 'Tri tipična domaćinstva', at: T(44, 's', 1)}, {t: 'ako sve cene porastu 21,8%', at: T(44, 's', 5), size: 56, color: C.volt}, {t: 'približno, bez ostalih stavki', at: T(45), size: 44}]} />; }},
  {s: 46, clip: 'novi-beograd', src: 'Približna računica', G: () => { const T = useT(); return <G.House title="STAN · 2 OSOBE" sub="Sve u zelenoj zoni" kwh={300} before={3400} after={4100} at={T(46)} bAt={T(48)} aAt={T(49)} dAt={T(50)} diff="+ oko 700 din mesečno" />; }},
  {s: 51, clip: 'selo-zima', src: 'Približna računica', G: () => { const T = useT(); return <G.House title="KUĆA · PORODICA" sub="Deo prelazi u plavu zonu" kwh={500} before={6400} after={7750} at={T(51)} bAt={T(53)} aAt={T(54)} dAt={T(55)} diff="+ oko 1.350 din mesečno" />; }},
  {s: 56, clip: 'img:grejalica.jpg', src: 'Približna računica', G: () => { const T = useT(); return <G.House title="KUĆA · GREJANJE NA STRUJU" sub="Zimi u crvenoj zoni" kwh={1300} before={21000} after={25600} at={T(56)} bAt={T(57)} aAt={T(58)} dAt={T(59)} diff="+ više od 4.500 din mesečno" />; }},
  {s: 60, clip: 'zena-zima', G: () => { const T = useT(); return <G.Lines kicker="Najviše bi platili" items={[{t: 'oni koji se greju na struju', at: T(60, 's', 1.5)}, {t: 'najstarija domaćinstva', at: T(60, 's', 4.5), color: C.volt}, {t: 'ljudi bez gasa i daljinskog grejanja', at: T(60, 's', 6.2), size: 52}]} />; }},
  {s: 61, clip: 'prodavnica', src: 'Izvor: Danas, Biznis.rs', G: () => { const T = useT(); return <G.Akciza at={T(61, 's', 2)} euAt={T(62)} noteAt={T(65)} />; }},
  {s: 67, clip: 'fascikle', off: 10, G: () => { const T = useT(); return <G.Lines kicker="Šta sledi" items={[{t: 'AERS proverava troškove', at: T(68)}, {t: 'neki su već precenjeni', at: T(69), size: 56}, {t: 'nova cena ne važi unazad', at: T(70, 's', 3), color: C.volt}]} />; }},
  {s: 71, clip: 'dalekovod-zalazak', off: 5, scrim: 'center', G: () => { const T = useT(); return <G.Outcomes head={T(71)} items={[['AERS odobri ceo zahtev', '+21,8%', T(73)], ['Odobri manje', 'npr. polovinu', T(74)], ['Država plati deo', 'poskupljenja nema ili je malo', T(75)]]} />; }},
  {s: 76, clip: 'penzionerka', G: () => { const T = useT(); return <G.Lines kicker="Ko će najviše osetiti" items={[{t: 'Grejanje na struju', at: T(77)}, {t: 'zimi plava i crvena zona', at: T(77, 's', 2.5), size: 52}, {t: 'Mala primanja', at: T(78), color: C.volt}]} />; }},
  {s: 79, clip: 'prodavnica', off: 20, G: () => { const T = useT(); return <G.Lines kicker="Firme" items={[{t: 'skuplja struja za firme', at: T(79, 's', .5)}, {t: '→ skuplje u prodavnicama', at: T(79, 's', 3.4), color: C.volt}]} />; }},
  {s: 80, clip: 'zgrada-noc', scrim: 'full', G: () => { const T = useT(); return <G.KnowDont yes={[['EPS traži 21,8%', T(81)], ['AERS traži dodatne podatke', T(82)], ['Država nudi 7, EPS traži 15 mlrd', T(83)]]} no={[['Da li će poskupeti', T(84)], ['Koliko i od kada', T(84, 's', 1.8)], ['Da li jednako u svim zonama', T(85)]]} />; }},
  {s: 86, clip: 'penzionerka', off: 6, src: 'Izvor: Ozon, SD, Trenutno', G: () => { const T = useT(); return <G.Discount at={T(86, 's', 2)} chipsAt={T(87, 's', 2.5)} />; }},
  {s: 88, clip: 'beograd-zgrade', off: 2, G: () => { const T = useT(); return <G.Checklist head="Ko ima pravo" headAt={T(88)} items={[['niska primanja', T(88, 's', 1.5)], ['korisnici dečjeg dodatka', T(88, 's', 3.6)], ['novčana socijalna pomoć', T(88, 's', 5.4)], ['dodatak za tuđu negu i pomoć', T(88, 's', 7)]]} />; }},
  {s: 89, clip: 'zena-zima', off: 8, G: () => { const T = useT(); return <G.Lines kicker="Penzioneri sa najnižim penzijama" items={[{t: 'Dobijaju automatski', at: T(89, 's', 2)}, {t: 'ako je brojilo na njihovo ime', at: T(89, 's', 4.8), color: C.volt, size: 60}]} />; }},
  {s: 90, clip: 'potpis', off: 1, G: () => { const T = useT(); return <G.Checklist head="Zahtev: opština ili eUprava" headAt={T(90, 's', 1)} items={[['lična karta', T(91, 's', 1)], ['dokaz o primanjima svih članova', T(91, 's', 2.4)], ['poslednji račun za struju', T(91, 's', 4.2)]]} />; }},
  {s: 92, clip: 'fascikle', off: 3, G: () => { const T = useT(); return <G.Lines items={[{t: 'Granice prihoda se menjaju', at: T(92)}, {t: 'proverite u svojoj opštini', at: T(92, 's', 3.5), color: C.volt}]} />; }},
  {s: 93, clip: 'selo-zima', off: 6, G: () => { const T = useT(); return <G.Lines items={[{t: 'Za mnoge porodice', at: T(93, 's', 2)}, {t: 'razlika između računa', at: T(93, 's', 4.5)}, {t: 'koji mogu i koji ne mogu da plate', at: T(93, 's', 6.2), color: C.volt, size: 58}]} />; }},
  {s: 94, clip: 'ves-masina', G: () => { const T = useT(); return <G.Lines kicker="Kako da uštedite" items={[{t: 'Noćna struja', at: T(95, 's', 1.2)}, {t: '4× jeftinija', at: T(95, 's', 2.8), color: C.volt, size: 120}]} />; }},
  {s: 96, clip: 'img:bojler.jpg', G: () => { const T = useT(); return <G.Lines kicker="Pustite noću" items={[{t: 'bojler', at: T(96)}, {t: 'veš', at: T(96, 's', .7)}, {t: 'sudove', at: T(96, 's', 1.3)}]} />; }},
  {s: 97, clip: 'stub-dalekovod', G: () => { const T = useT(); return <G.Limit350 at={T(97)} bAt={T(98, 's', 1)} />; }},
  {s: 99, clip: 'zgrada-noc', off: 2, G: () => { const T = useT(); return <G.Lines kicker="Jeftinija tarifa" items={[{t: 'Tačno vreme: sajt EPS-a', at: T(99, 's', 1)}, {t: 'razlikuje se leti i zimi', at: T(99, 's', 4.2), color: C.volt, size: 56}]} />; }},
  {s: 100, clip: 'industrija-noc', off: 4, G: () => { const T = useT(); return <G.Lines items={[{t: 'Nije samo priča o procentima', at: T(100), size: 60}, {t: 'Ko će platiti?', at: T(101, 's', 1.2), color: C.volt, size: 110}, {t: 'građani kroz račun', at: T(101, 's', 5)}, {t: 'ili svi mi kroz budžet', at: T(101, 's', 6.6)}]} />; }},
  {s: 102, clip: 'beograd-reka', off: 2, G: () => { const T = useT(); return <G.Lines items={[{t: 'Čim AERS odluči:', at: T(102, 's', .5)}, {t: 'nastavak sa novim cenama', at: T(102, 's', 2.4), color: C.volt}]} />; }},
  {s: 103, clip: 'zgrada-noc', scrim: 'full', G: () => { const T = useT(); return <G.CTA at={T(103, 's', .4)} logoAt={T(104, 's', 1)} />; }},
];

// početak kadra = početak njegove prve rečenice (malo ranije)
const starts = B.map((b) => Math.max(0, Math.round((S[b.s].s - 0.3) * FPS)));

const BRoll: React.FC<{clip: string; off: number; len: number; scrim: string}> = ({clip, off, len, scrim}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, len], [1.04, 1.14]);
  const panX = interpolate(f, [0, len], [-12, 12]);
  const style: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom}) translateX(${panX}px)`, filter: 'saturate(.82) brightness(.78) contrast(1.06)'};
  let media: React.ReactNode;
  if (clip.startsWith('img:')) {
    media = <Img src={staticFile('media/' + clip.slice(4))} style={style} />;
  } else {
    const L = CLIPS[clip] - off;
    const rate = Math.max(0.6, Math.min(1, L / (len / FPS)));
    const loopLen = Math.floor((L / rate) * FPS) - 2;
    const vid = <OffthreadVideo src={staticFile(`media/${clip}.mp4`)} muted startFrom={Math.round(off * FPS)} playbackRate={rate} style={style} />;
    media = loopLen < len ? <Loop durationInFrames={loopLen}>{vid}</Loop> : vid;
  }
  const scr =
    scrim === 'left' ? 'linear-gradient(90deg, rgba(8,9,11,.82) 0%, rgba(8,9,11,.55) 45%, rgba(8,9,11,.1) 80%)'
      : scrim === 'center' ? 'radial-gradient(ellipse at center, rgba(8,9,11,.55) 0%, rgba(8,9,11,.75) 100%)'
        : 'rgba(8,9,11,.68)';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      {media}
      <AbsoluteFill style={{background: scr}} />
    </AbsoluteFill>
  );
};

const Source: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [LEAD + 20, LEAD + 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', right: 60, bottom: 40, fontFamily: F.sans, fontWeight: 600, fontSize: 22, color: 'rgba(255,255,255,.7)', opacity: o}}>{text}</div>;
};

export const Film: React.FC<{showSources: boolean}> = ({showSources}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {B.map((b, i) => {
      const st = starts[i];
      const en = i + 1 < B.length ? starts[i + 1] : TOTAL;
      const from = Math.max(0, st - LEAD);
      const lead = st - from;
      const dur = en - from + LEAD;
      const Gfx = b.G;
      return (
        <Sequence key={i} from={from} durationInFrames={Math.min(dur, TOTAL - from)}>
          <Fade lead={lead} dur={dur}>
            <BeatCtx.Provider value={{startSec: st / FPS, lead, dur}}>
              <BRoll clip={b.clip} off={b.off ?? 0} len={dur} scrim={b.scrim ?? 'left'} />
              <Gfx />
              {showSources && b.src && <Source text={b.src} />}
            </BeatCtx.Provider>
          </Fade>
        </Sequence>
      );
    })}
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);

const Fade: React.FC<{lead: number; dur: number; children: React.ReactNode}> = ({lead, children}) => {
  const f = useCurrentFrame();
  const o = lead ? interpolate(f, [0, lead], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

// neiskorišćeni uvozi drže tipove na okupu
void Kicker; void Pop; void Zone; void C;
