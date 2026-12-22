import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './theme';
import W from './words.json';

// Vertikalni Short 1080×1920: Sveti Nikola, slava.
export const FPS = 30;
export const DUR = 48.0;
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

const Video: React.FC<{src: string; dur: number; dim?: number; credit?: string; start?: number}> = ({src, dur, dim = 0.5, credit = 'Снимак: Pixabay', start = 0}) => {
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

const Head: React.FC<{k?: string; a: string; b?: string; size?: number; now?: boolean; kc?: string}> = ({k = '19. ДЕЦЕМБАР', a, b, size = 150, now, kc = C.red}) => (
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


const _fade = (f: number, d: number, l = 10) => interpolate(f, [d, d + l], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const GOLD = '#E8B54A';
const Dark: React.FC<{o?: number}> = ({o = 0.55}) => <AbsoluteFill style={{background: `rgba(5,5,8,${o})`}} />;

// кеса злата, нацртана
const Bag: React.FC = () => (
  <svg width={250} height={280} viewBox="0 0 250 280">
    <path d="M95 60 C80 40 90 20 125 22 C160 20 170 40 155 60 Z" fill="#9C6B2F" />
    <rect x={92} y={56} width={66} height={16} rx={8} fill="#5E3B14" />
    <path d="M100 70 C30 110 20 250 125 262 C230 250 220 110 150 70 Z" fill="#B8823C" />
    <path d="M100 70 C60 110 55 220 110 250" stroke="#8A5A22" strokeWidth={8} fill="none" opacity={0.6} />
    <circle cx={125} cy={175} r={44} fill={GOLD} stroke="#FFF1B8" strokeWidth={6} />
    <text x={125} y={194} textAnchor="middle" fontFamily="Inter Display" fontWeight={900} fontSize={54} fill="#7A4E14">✝</text>
  </svg>
);

// три кесе падају на речи „злата", „још једну", „и трећу"
const Bags: React.FC<{at: number[]}> = ({at}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 720, left: 30, right: 30, display: 'flex', justifyContent: 'space-around'}}>
      {at.map((t, i) => {
        const s = spring({frame: f - t * FPS, fps: FPS, config: {damping: 10, stiffness: 140}});
        const glow = interpolate(f - t * FPS, [0, 6, 30], [0, 1, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * -500}px)`}}>
            <div style={{filter: `drop-shadow(0 0 ${40 * glow}px ${GOLD})`, transform: 'scale(.95)'}}><Bag /></div>
            <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 90, color: GOLD, textShadow: '0 6px 30px rgba(0,0,0,.9)'}}>{i + 1}</div>
          </div>
        );
      })}
    </div>
  );
};

const Chips: React.FC<{items: [string, number][]}> = ({items}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 700, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 26}}>
      {items.map(([t, at], i) => {
        const s = spring({frame: f - at * FPS, fps: FPS, config: {damping: 13, stiffness: 170}});
        return (
          <div key={i} style={{alignSelf: 'flex-start', opacity: Math.min(1, s * 1.5), transform: `translateX(${(1 - s) * -120}px)`, background: 'rgba(10,10,14,.72)', borderLeft: `14px solid ${GOLD}`, padding: '14px 34px', fontFamily: F.disp, fontWeight: 900, fontSize: 92, color: C.white, letterSpacing: -1}}>{t}</div>
        );
      })}
    </div>
  );
};

// „СРЕЋНА СЛАВА!" на крају: велико, златно
const Slava: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f - d, fps: FPS, config: {damping: 11, stiffness: 120}});
  const sh = interpolate((f - d) % 60, [0, 60], [-30, 130]);
  return (
    <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', opacity: Math.min(1, s * 1.5), transform: `scale(${0.7 + 0.3 * s})`}}>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, letterSpacing: 10, color: C.white, marginBottom: 10}}>СВИМА КОЈИ ДАНАС СЛАВЕ</div>
      {['СРЕЋНА', 'СЛАВА!'].map((t) => (
        <div key={t} style={{fontFamily: F.disp, fontWeight: 900, fontSize: 210, lineHeight: 0.95, letterSpacing: -6,
          background: `linear-gradient(100deg, ${GOLD} ${sh - 20}%, #FFF4C8 ${sh}%, ${GOLD} ${sh + 20}%)`, WebkitBackgroundClip: 'text', color: 'transparent',
          filter: 'drop-shadow(0 10px 30px rgba(0,0,0,.85))'}}>{t}</div>
      ))}
    </div>
  );
};

const PX = 'Фото: Pixabay';
const UN = 'Фото: Unsplash';
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 4.4, el: <><Photo src="media/ikona.jpg" dur={4.4} full y={-10} credit={PX} /><Dark o={0.25} /><Head k="19. ДЕЦЕМБАР" kc={GOLD} a="СРЕЋАН" b="СВЕТИ НИКОЛА" size={140} now /></>},
  {s: 4.4, e: 8.1, el: <><Photo src="media/vitraz.jpg" dur={3.7} full y={-10} credit={UN} /><Head k="НАЈЧЕШЋА СЛАВА" kc={GOLD} a="КО ЈЕ" b="БИО ОН?" size={170} /></>},
  {s: 8.1, e: 14.7, el: <><Photo src="media/mozaik.jpg" dur={6.6} credit={PX} /><Head k="IV ВЕК · МИРА, ДАНАШЊА ТУРСКА" kc={GOLD} a="ЕПИСКОП" b="ГРАДА МИРА" size={130} /></>},
  {s: 14.7, e: 20.8, el: <><Photo src="media/prozor.jpg" dur={6.1} full credit={UN} /><Dark o={0.4} /><Head k="ПРИЧА КАЖЕ" kc={GOLD} a="ТРИ КЋЕРИ," b="БЕЗ МИРАЗА" size={140} /></>},
  {s: 20.8, e: 28.5, el: <><Photo src="media/zlato.jpg" dur={7.7} full credit={UN} /><Dark o={0.6} /><Head k="НОЋУ, ТАЈНО" kc={GOLD} a="КРОЗ" b="ПРОЗОР" size={150} /><Bags at={[4.3, 5.4, 6.55]} /></>},
  {s: 28.5, e: 33.2, el: <><Video src="media/brod.mp4" dur={4.7} dim={0.35} /><Head k="ЗАШТИТНИК" kc={GOLD} a="КОГА ЧУВА?" size={130} /><Chips items={[['ДЕЦЕ', 1.9], ['ПУТНИКА', 2.7], ['МОРНАРА', 3.5]]} /></>},
  {s: 33.2, e: 36.5, el: <><Photo src="media/deda.jpg" dur={3.3} full y={-5} credit={UN} /><Dark o={0.3} /><Head k="ИЗ ЊЕГОВИХ ПРИЧА" kc={GOLD} a="ДЕДА" b="МРАЗ" size={190} /></>},
  {s: 36.5, e: 40.9, el: <><Photo src="media/riba.jpg" dur={4.4} full credit={UN} /><Dark o={0.25} /><Head k="БОЖИЋНИ ПОСТ" kc={GOLD} a="НА ТРПЕЗИ" b="РИБА" size={150} /></>},
  {s: 40.9, e: DUR, el: <><Video src="media/svece.mp4" dur={7.1} dim={0.3} /><Slava d={52} /><End /></>},
];

const X = 6;
const Beat: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Nikola: React.FC = () => (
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
