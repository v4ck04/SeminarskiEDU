import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './theme';
import W from './words.json';

// Vertikalni Short 1080×1920: lažne žrtve Bariča.
export const FPS = 30;
export const DUR = 58.6;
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
          {w.w.replace(/[.,:;„"]/g, '')}{' '}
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
        <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: `50% ${30 + y}%`, transform: `scale(${z})`, filter: flt}} />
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

const Head: React.FC<{k?: string; a: string; b?: string; size?: number; now?: boolean; kc?: string}> = ({k = 'BARIČ', a, b, size = 150, now, kc = C.red}) => (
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

const BigStamp: React.FC<{t: string; c?: string; d?: number; top?: number; size?: number}> = ({t, c = C.red, d = 12, top = 820, size = 130}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - d, fps, config: {damping: 9, stiffness: 220}});
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `rotate(-10deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 2), border: `12px solid ${c}`, color: c, fontFamily: F.disp, fontWeight: 900, fontSize: size, letterSpacing: 4, padding: '6px 36px', background: 'rgba(0,0,0,.45)', whiteSpace: 'nowrap'}}>{t}</div>
    </div>
  );
};

// izmišljena poruka, bez imena
const Chat: React.FC<{msgs: {t: string; me?: boolean; d: number}[]}> = ({msgs}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 640, left: 60, right: 60, display: 'flex', flexDirection: 'column', gap: 22}}>
      {msgs.map((m, i) => {
        const a = fade(f, m.d, 8);
        return (
          <div key={i} style={{alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: 820, opacity: a, transform: `translateY(${(1 - a) * 30}px) scale(${0.95 + 0.05 * a})`, background: m.me ? '#2F7CF6' : '#F1F1F3', color: m.me ? C.white : C.ink, fontFamily: F.sans, fontWeight: 600, fontSize: 50, lineHeight: 1.2, padding: '26px 34px', borderRadius: 40, borderBottomLeftRadius: m.me ? 40 : 8, borderBottomRightRadius: m.me ? 8 : 40, boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
            {m.t}
          </div>
        );
      })}
    </div>
  );
};

const MapZB: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [8, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const A = {x: 250, y: 720}, Bp = {x: 800, y: 1000};
  const dot = (q: {x: number; y: number}, label: string, c: string, d: number) => (
    <g opacity={fade(f, d, 8)}>
      <circle cx={q.x} cy={q.y} r={26} fill={c} />
      <circle cx={q.x} cy={q.y} r={26 + 30 * ((f % 30) / 30)} fill="none" stroke={c} strokeWidth={4} opacity={1 - (f % 30) / 30} />
      <text x={q.x} y={q.y - 52} textAnchor="middle" fill={C.white} style={{fontFamily: F.disp, fontWeight: 900, fontSize: 64}}>{label}</text>
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <line x1={Bp.x} y1={Bp.y} x2={Bp.x + (A.x - Bp.x) * p} y2={Bp.y + (A.y - Bp.y) * p} stroke={C.volt} strokeWidth={8} strokeDasharray="22 16" />
      {dot(A, 'BARIČ', C.red, 0)}
      {dot(Bp, 'ZAJEČAR', C.volt, 4)}
    </svg>
  );
};

const Check: React.FC<{rows: [string, number][]}> = ({rows}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 700, left: 90, right: 90, display: 'flex', flexDirection: 'column', gap: 34}}>
      {rows.map(([t, d], i) => {
        const a = fade(f, d, 8);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 36, opacity: 0.25 + 0.75 * a}}>
            <div style={{width: 120, height: 120, borderRadius: 24, border: `8px solid ${a > 0.5 ? C.volt : 'rgba(255,255,255,.6)'}`, background: 'rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={80} height={80} viewBox="0 0 80 80"><path d="M12 42 L32 62 L70 16" fill="none" stroke={C.volt} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={100} strokeDashoffset={100 * (1 - a)} /></svg>
            </div>
            <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 110, color: C.white, letterSpacing: -2, textShadow: '0 8px 30px rgba(0,0,0,.8)'}}>{t}</div>
          </div>
        );
      })}
    </div>
  );
};

const Official: React.FC = () => {
  const f = useCurrentFrame();
  const row = (d: number, k: string, v: string) => (
    <div style={{opacity: fade(f, d), transform: `translateX(${(1 - fade(f, d)) * -40}px)`, marginTop: 26}}>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: C.volt}}>{k}</div>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 58, color: C.white, lineHeight: 1.1}}>{v}</div>
    </div>
  );
  return (
    <div style={{opacity: fade(f, 84), position: 'absolute', top: 690, left: 60, right: 60, background: 'rgba(10,10,12,.85)', borderLeft: `10px solid ${C.volt}`, padding: '20px 36px 40px'}}>
      {row(90, 'ZVANIČNI RAČUN', 'Republika Srbija za Barič')}
      {row(120, 'ZVANIČNI RAČUN', 'Crveni krst Srbije')}
      {row(150, 'BROJEVI RAČUNA', 'u opisu ispod')}
    </div>
  );
};

const Big: React.FC<{a: string; b: string}> = ({a, b}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 12, stiffness: 200}});
  return (
    <AbsoluteFill style={{background: '#0A0A0C', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{transform: `scale(${1.4 - 0.4 * s})`, opacity: s, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 190, lineHeight: 0.95, letterSpacing: -5, marginTop: -300}}>
        <div style={{color: C.white}}>{a}</div>
        <div style={{color: C.red}}>{b}</div>
      </div>
    </AbsoluteFill>
  );
};

const P = 'Snimak: Pixabay (ilustracija)';
const Dark: React.FC = () => <AbsoluteFill style={{background: 'rgba(5,5,8,.55)'}} />;
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 5.5, el: <><Video src="media/dron-b.mp4" dur={5.5} dim={0.4} /><Head k="PREVARA" a="LAŽNA ŽRTVA" b="BARIČA" size={140} now /></>},
  {s: 5.5, e: 10.6, el: <><Video src="media/p202987.mp4" dur={5.1} dim={0.55} credit={P} /><Head k="ZAJEČAR" a="SKUPLJAO" b="NOVAC" size={150} /><Chat msgs={[{t: 'Ostao sam bez kuće u Bariču 😢', d: 14}, {t: 'Pomozite, bilo šta 🙏', d: 40}, {t: 'Šaljem odmah ❤️', me: true, d: 80}]} /></>},
  {s: 10.6, e: 15.3, el: <><Video src="media/dron-d.mp4" dur={4.7} dim={0.72} /><Dark /><Head k="NA SNIMKU" a="PRIZNAO" size={150} /><MapZB /><BigStamp t="NIJE IZ BARIČA" d={100} top={1170} size={78} /></>},
  {s: 15.3, e: 17.3, el: <Shake><Video src="media/p55674.mp4" dur={2} dim={0.35} credit={P} start={2} /><Head k="NOVAC ZA BARIČ" a="PROKOCKAO" size={150} now /></Shake>},
  {s: 17.3, e: 18.85, el: <Big a="I NIJE" b="JEDINI" />},
  {s: 18.85, e: 26.0, el: <><Video src="media/p7315.mp4" dur={7.2} dim={0.05} credit={P} /><Head k="NOVI SAD" a="UHAPŠEN" b="MLADIĆ (28)" size={140} /><div style={{position: 'absolute', top: 620, left: 70, fontFamily: F.sans, fontWeight: 700, fontSize: 40, color: 'rgba(255,255,255,.9)', textShadow: '0 4px 20px rgba(0,0,0,.9)'}}>zbog sumnje na pokušaj prevare</div></>},
  {s: 26.0, e: 32.6, el: <><Video src="media/p202987.mp4" dur={6.6} dim={0.6} credit={P} start={6} /><Head k="VLASNIK LOKALA" a="TRAŽIO JE" b="DOKAZE" size={140} /><Chat msgs={[{t: 'Kako se zovete i gde tačno živite?', me: true, d: 70}, {t: 'Pošaljite neki dokaz.', me: true, d: 100}, {t: '…', d: 135}]} /></>},
  {s: 32.6, e: 37.1, el: <><Video src="media/p338612.mp4" dur={4.5} dim={0.35} credit={P} /><Head k="PREMA REČIMA ADVOKATA" a="UHAPŠEN NA" b="PRIMOPREDAJI" size={118} /></>},
  {s: 37.1, e: 46.1, el: <><Video src="media/dron-d.mp4" dur={9} dim={0.75} start={4} /><Dark /><Head k="PRE NEGO ŠTO POŠALJETE" a="PROVERITE" size={150} /><Check rows={[['IME', 187], ['ADRESA', 217], ['DOKAZ', 242]]} /></>},
  {s: 46.1, e: 53.9, el: <><Video src="media/dron-b.mp4" dur={7.8} dim={0.75} start={3} /><Dark /><Head k="NAJSIGURNIJE" a="UPLATITE" b="ZVANIČNO" size={140} /><Official /><BigStamp t="BEZ PROVIZIJE" c="#3FBF6A" d={190} top={1175} size={78} /></>},
  {s: 53.9, e: DUR, el: <><Video src="media/dron-b.mp4" dur={4.7} dim={0.5} start={8} /><Head k="BARIČ" a="POMOZITE" b="PRAVIM LJUDIMA" size={118} /><End /></>},
];

const X = 6;
const Beat: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Lazne: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {B.map((b, i) => (
      <Sequence key={i} from={Math.round(b.s * FPS)} durationInFrames={Math.round((b.e - b.s) * FPS) + X}>
        <Beat b={b} i={i} />
      </Sequence>
    ))}
    <Captions />
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);
