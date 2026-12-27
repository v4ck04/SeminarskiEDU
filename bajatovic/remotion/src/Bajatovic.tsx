import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, num} from './theme';
import W from './words.json';

// Vertikalni Short 1080×1920: imovinska karta direktora Srbijagasa.
export const FPS = 30;
export const DUR = 59.6;
const WORDS = W as {w: string; st: number; en: number; li: number}[];

const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = WORDS.findIndex((w) => w.st <= t && t < w.en + 0.3);
  if (i < 0) return null;
  const cur = WORDS[i];
  const lw = WORDS.filter((w) => w.li === cur.li);
  const k = lw.indexOf(cur);
  const g = lw.slice(Math.floor(k / 3) * 3, Math.floor(k / 3) * 3 + 3);
  return (
    <div style={{position: 'absolute', top: 1360, left: 50, right: 50, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 80, lineHeight: 1.1, letterSpacing: -1, textTransform: 'uppercase'}}>
      {g.map((w, j) => (
        <span key={j} style={{color: w === cur ? C.volt : C.white, textShadow: '0 4px 0 rgba(0,0,0,.9), 0 8px 30px rgba(0,0,0,.9)'}}>
          {w.w.replace(/[.,:;„"“”]/g, '')}{' '}
        </span>
      ))}
    </div>
  );
};

const Shade: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.78) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 58%, rgba(0,0,0,.85) 100%)'}} />
);

// mala fotografija: mutna kopija preko celog ekrana + oštra slika u sredini
const Photo: React.FC<{src: string; dur: number; gray?: number; credit?: string; full?: boolean; y?: number}> = ({src, dur, gray = 0, credit, full, y = 0}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], [1.04, 1.14]);
  const flt = `grayscale(${gray}) contrast(1.05)`;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Img src={staticFile(src)} style={{position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', filter: `blur(40px) brightness(.45) ${flt}`}} />
      {full ? (
        <div style={{position: 'absolute', top: 520, left: 0, width: 1080, height: 1400, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 90px)'}}>
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${50 + y}% 0%`, transform: `scale(${z})`, transformOrigin: '50% 20%', filter: flt}} />
        </div>
      ) : (
        <div style={{position: 'absolute', top: 610, left: 40, right: 40, height: 700, overflow: 'hidden', borderRadius: 10, boxShadow: '0 30px 80px rgba(0,0,0,.7)'}}>
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: flt}} />
        </div>
      )}
      <Shade />
      {credit && <div style={{position: 'absolute', top: full ? 1270 : 1290, right: 50, fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.75)'}}>{credit}</div>}
    </AbsoluteFill>
  );
};

const Video: React.FC<{src: string; dur: number; dim?: number; credit?: string; start?: number}> = ({src, dur, dim = 0.5, credit = 'Snimak: društvene mreže', start = 0}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], [1.08, 1.2]);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(src)} startFrom={start * FPS} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: `brightness(${1 - dim}) contrast(1.08)`}} />
      <Shade />
      <div style={{position: 'absolute', top: 1270, right: 50, fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.75)'}}>{credit}</div>
    </AbsoluteFill>
  );
};

const Pop: React.FC<{d?: number; children: React.ReactNode}> = ({d = 0, children}) => {
  const f = useCurrentFrame() + (d < 0 ? 100 : 0);
  const {fps} = useVideoConfig();
  const s = spring({frame: f - Math.max(0, d), fps, config: {damping: 14, stiffness: 180}});
  return <div style={{opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + 0.1 * s})`, transformOrigin: 'left center'}}>{children}</div>;
};

const Head: React.FC<{k?: string; a: string; b?: string; size?: number; now?: boolean; kc?: string}> = ({k = 'SRBIJAGAS', a, b, size = 150, now, kc = C.red}) => (
  <div style={{position: 'absolute', top: 220, left: 70, right: 70}}>
    <Pop d={now ? -1 : 0}>
      <div style={{display: 'inline-block', background: kc, color: C.white, fontFamily: F.sans, fontWeight: 800, fontSize: 32, letterSpacing: 4, padding: '10px 20px'}}>{k}</div>
    </Pop>
    <Pop d={now ? -1 : 4}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -4, color: C.white, marginTop: 22, textShadow: '0 10px 40px rgba(0,0,0,.7)'}}>{a}</div>
    </Pop>
    {b && (
      <Pop d={now ? -1 : 9}>
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -4, color: C.volt, textShadow: '0 10px 40px rgba(0,0,0,.7)'}}>{b}</div>
      </Pop>
    )}
  </div>
);

const End: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [40, 55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 1110, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, opacity: a}}>
      <Img src={staticFile('logo.png')} style={{width: 90, height: 90, borderRadius: 45}} />
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.white}}>ŠPIJUNKA</div>
    </div>
  );
};

const Shake: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 14], [1, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{transform: `translate(${Math.sin(f * 2.3) * 22 * k}px, ${Math.cos(f * 3.1) * 16 * k}px)`}}>{children}</AbsoluteFill>;
};


const fade = (f: number, d: number, l = 10) => interpolate(f, [d, d + l], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Stamp: React.FC<{t: string; d?: number; top?: number; size?: number}> = ({t, d = 10, top = 840, size = 150}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - d, fps, config: {damping: 9, stiffness: 220}});
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `rotate(-12deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 2), border: `12px solid ${C.red}`, color: C.red, fontFamily: F.disp, fontWeight: 900, fontSize: size, letterSpacing: 6, padding: '6px 40px', background: 'rgba(0,0,0,.35)'}}>{t}</div>
    </div>
  );
};



const Dark: React.FC<{o?: number}> = ({o = 0.55}) => <AbsoluteFill style={{background: `rgba(5,5,8,${o})`}} />;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;


const Count: React.FC<{to: number; from?: number; len?: number; size?: number; top?: number; unit?: string}> = ({to, from = 0, len = 1.2, size = 300, top = 640, unit}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [0, len * FPS], [from, to], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', top, left: 40, right: 40, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, color: C.volt, textShadow: '0 12px 50px rgba(0,0,0,.85)'}}>
      <div style={{fontSize: size, lineHeight: 1, letterSpacing: -6, fontVariantNumeric: 'tabular-nums'}}>{num(Math.round(v))}</div>
      {unit && <div style={{fontSize: 60, color: C.white, letterSpacing: -1, marginTop: 10}}>{unit}</div>}
    </div>
  );
};

// 98 kvadratića = 98 prijavljenih nepokretnosti; `hi` = broj istaknutih
const Grid: React.FC<{hi?: number; len?: number}> = ({hi = 98, len = 1.6}) => {
  const f = useCurrentFrame();
  const n = interpolate(f, [4, 4 + len * FPS], [0, hi], clamp);
  return (
    <div style={{position: 'absolute', top: 590, left: 90, width: 900, display: 'flex', flexWrap: 'wrap', gap: 12}}>
      {Array.from({length: 98}, (_, i) => {
        const on = i < n;
        return (
          <svg key={i} width={53} height={53} viewBox="0 0 24 24" style={{transform: `scale(${on ? 1 : 0.86})`}}>
            <path d="M12 3 L22 11 H19 V21 H5 V11 H2 Z" fill={on ? C.volt : 'rgba(255,255,255,.16)'} />
          </svg>
        );
      })}
    </div>
  );
};

const PAY: [string, number][] = [['Gastrans, direktor', 1702220], ['Jugorosgaz, nadzorni odbor', 1465105], ['Banatski Dvor, nadzorni odbor', 586065], ['Srbijagas, direktor', 258253]];
const Pays: React.FC<{total: number}> = ({total}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 560, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 20}}>
      {[3, 0, 1, 2].map((p, i) => {
        const a = i === 0 ? 1 : interpolate(f, [i * 12, i * 12 + 10], [0, 1], clamp);
        return (
          <div key={p} style={{opacity: a, transform: `translateX(${(1 - a) * 60}px)`}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: F.sans, fontWeight: 700, color: C.white}}>
              <span style={{fontSize: 34}}>{PAY[p][0]}</span>
              <span style={{fontSize: 42, fontFamily: F.disp, fontWeight: 900, fontVariantNumeric: 'tabular-nums'}}>{num(PAY[p][1])}</span>
            </div>
            <div style={{height: 22, marginTop: 8, borderRadius: 4, width: `${(PAY[p][1] / PAY[0][1]) * 100 * a}%`, background: p === 3 ? C.white : C.volt}} />
          </div>
        );
      })}
      <div style={{opacity: interpolate(f, [total, total + 8], [0, 1], clamp), borderTop: '4px solid rgba(255,255,255,.5)', paddingTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: F.disp, fontWeight: 900, color: C.volt}}>
        <span style={{fontSize: 50}}>UKUPNO</span>
        <span style={{fontSize: 92, letterSpacing: -2}}>4.011.643</span>
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,.75)'}}>dinara neto mesečno · prijava od 27. 11. 2026.</div>
    </div>
  );
};

const Tv: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const q = t < 3.3;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile('media/tv.mp4')} muted style={{position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', filter: 'blur(40px) brightness(.4)'}} />
      <div style={{position: 'absolute', top: 640, left: 0, width: 1080, height: 640, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.7)'}}>
        <OffthreadVideo src={staticFile('media/tv.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', top: 1296, right: 50, fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.75)'}}>Snimak: TV Prva / Slobodni mediji</div>
      <div style={{position: 'absolute', top: 1370, left: 60, right: 60, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: q ? 62 : 92, lineHeight: 1.08, color: q ? C.white : C.volt, textShadow: '0 4px 0 #000, 0 8px 30px #000'}}>{q ? '„Zarađujete i do 30.000 evra mesečno?“' : '„Sad je to nešto više.“'}</div>
    </AbsoluteFill>
  );
};

const Vehicles: React.FC = () => {
  const f = useCurrentFrame();
  const L: [string, number][] = [['Audi S8', 2.4], ['traktor John Deere', 3.05], ['kamion TAM', 3.5], ['čamci', 4.45]];
  return (
    <div style={{position: 'absolute', top: 640, left: 70, display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-start'}}>
      {L.map(([t, at]) => {
        const a = interpolate(f, [at * FPS, at * FPS + 6], [0, 1], clamp);
        return <div key={t} style={{opacity: a, transform: `translateX(${(1 - a) * -80}px)`, background: C.volt, color: C.ink, fontFamily: F.disp, fontWeight: 900, fontSize: 74, letterSpacing: -2, padding: '6px 28px'}}>{t}</div>;
      })}
    </div>
  );
};

// poziv na praćenje i lajk (12–14,9 s): palac i dugme se „kliknu"
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inn = spring({frame: f, fps, config: {damping: 12, stiffness: 170}});
  const out = interpolate(f, [80, 87], [1, 0], clamp);
  const press = (at: number) => 1 - 0.14 * Math.max(0, 1 - Math.abs(f - at) / 5);
  const liked = f >= 24;
  const followed = f >= 44;
  return (
    <div style={{position: 'absolute', top: 960, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'center', opacity: Math.min(1, inn * 1.4) * out, transform: `translateY(${(1 - inn) * 120}px)`}}>
      <div style={{width: 150, height: 150, borderRadius: 75, background: liked ? C.volt : C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${press(24)}) rotate(${liked ? Math.sin((f - 24) / 2.5) * 14 * Math.max(0, 1 - (f - 24) / 18) : 0}deg)`, boxShadow: '0 16px 50px rgba(0,0,0,.6)'}}>
        <svg width={84} height={84} viewBox="0 0 24 24"><path d="M2 10h4v11H2zM8 21h9.5a2.5 2.5 0 0 0 2.4-1.8l2-7A2.5 2.5 0 0 0 19.500 9H14.500l.8-4.200A2.300 2.300 0 0 0 11 3.500L8 10z" fill={C.ink} /></svg>
      </div>
      <div style={{height: 150, padding: '0 54px', borderRadius: 75, background: followed ? C.white : C.red, color: followed ? C.ink : C.white, display: 'flex', alignItems: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 76, letterSpacing: -2, transform: `scale(${press(44)})`, boxShadow: '0 16px 50px rgba(0,0,0,.6)'}}>{followed ? 'PRATIŠ ✓' : 'ZAPRATI'}</div>
    </div>
  );
};

const PX = 'Snimak: Pixabay (ilustracija)';
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 3.3, el: <><Photo src="media/p1.jpg" dur={3.3} full y={-7} credit="Foto: Vreme" /><Head k="JEDAN DIREKTOR" a="98" b="NEKRETNINA" size={156} now /></>},
  {s: 3.3, e: 7.3, el: <><Photo src="media/p3.jpg" dur={4} full credit="Foto: Telegraf / N. Pančić" /><Head k="NA ČELU OD 2008." a="DUŠAN" b="BAJATOVIĆ" size={156} /></>},
  {s: 7.3, e: 9.7, el: <><AbsoluteFill style={{background: '#14171c'}} /><Grid /><Head k="IMOVINSKA KARTA" a="98 STAVKI" size={140} /></>},
  {s: 9.7, e: 12.0, el: <><Video src="media/polja.mp4" dur={2.3} dim={0.25} credit={PX} /><Head k="ZEMLJIŠTE" a="39,29" b="HEKTARA" size={180} /></>},
  {s: 12.0, e: 14.9, el: <><Video src="media/polja.mp4" dur={2.9} dim={0.35} credit={PX} start={4} /><Head k="NA SPISKU" a="KUĆE, NJIVE," b="VINOGRADI" size={136} /></>},
  {s: 14.9, e: 20.3, el: <><Video src="media/traktor.mp4" dur={4.9} dim={0.45} credit={PX} /><Head k="VOZILA I PLOVILA" a="11" size={240} /><Vehicles /></>},
  {s: 20.3, e: 25.5, el: <><Video src="media/gas.mp4" dur={5.2} dim={0.35} credit={PX} /><Head k="SRBIJAGAS" a="A PLATA?" size={170} /><Sequence from={54} layout="none"><Count to={258253} size={210} unit="dinara mesečno" /></Sequence></>},
  {s: 25.5, e: 32.2, el: <><Photo src="media/p4.jpg" dur={6.7} full credit="" /><Dark o={0.72} /><Head k="GASNI SEKTOR" a="4 FUNKCIJE" size={150} /><Pays total={96} /></>},
  {s: 32.2, e: 38.4, el: <><Tv /><Head k="TV PRVA, APRIL 2021." a="NJEGOVE" b="REČI" size={150} now /></>},
  {s: 38.4, e: 42.6, el: <><AbsoluteFill style={{background: '#14171c'}} /><Grid hi={66} len={2} /><Head k="OD PRVE PRIJAVE" a="+66 NOVIH" size={150} /></>},
  {s: 42.6, e: 46.5, el: <><Photo src="media/p2.jpg" dur={3.9} full credit="Foto: Mondo" /><Head k="ŠALE NA MREŽAMA" a="„IMA SVOJ" b="KATASTAR“" size={150} /></>},
  {s: 46.5, e: 51.7, el: <><Photo src="media/p4.jpg" dur={5.2} full y={8} credit="Foto: B92" /><Head k="DA BUDEMO POŠTENI" a="SVE JE SAM" b="PRIJAVIO" size={146} /></>},
  {s: 51.7, e: DUR, el: <><Photo src="media/p3.jpg" dur={7.9} full credit="Foto: Telegraf / N. Pančić" /><Dark o={0.3} /><Head k="PIŠITE U KOMENTARIMA" a="4 FUNKCIJE," b="1 ČOVEK?" size={150} /><End /></>},
];

const X = 6;
const BeatV: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Bajatovic: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {B.map((b, i) => (
      <Sequence key={i} from={Math.round(b.s * FPS)} durationInFrames={Math.round((b.e - b.s) * FPS) + X}>
        <BeatV b={b} i={i} />
      </Sequence>
    ))}
    <Sequence from={12 * FPS} durationInFrames={88} layout="none"><Cta /></Sequence>
    <Captions />
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);
