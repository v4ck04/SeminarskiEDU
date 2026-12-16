import React from 'react';
import {Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F, num} from './theme';
import {Card, Chip, Count, Kicker, Line, Pop, Zone, ease, useT} from './ui';

const clampI = (f: number, a: number[], b: number[]) =>
  interpolate(f, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

// Račun: 3.400 → 4.100 din
export const BillHook: React.FC = () => {
  const f = useCurrentFrame();
  const T = useT();
  const sw = T(0, 's', 3.0);
  const p = ease(f, sw, 24);
  return (
    <Zone side="left">
      <Pop at={T(0) + 4}><Kicker>Račun za struju · mesečno</Kicker></Pop>
      <Pop at={T(0) + 10}>
        <div style={{position: 'relative', height: 250, fontFamily: F.disp, fontWeight: 900, fontSize: 240, letterSpacing: -6, color: C.white}}>
          <div style={{position: 'absolute', opacity: 1 - p, transform: `translateY(${-p * 60}px)`}}>3.400 <span style={{fontSize: 90}}>din</span></div>
          <div style={{position: 'absolute', opacity: p, transform: `translateY(${(1 - p) * 60}px)`, color: '#FF6B5C'}}>
            <Count from={3400} to={4100} at={sw} d={34} /> <span style={{fontSize: 90}}>din</span>
          </div>
        </div>
      </Pop>
      <Pop at={sw + 30}><Chip bg={C.red} color={C.white} size={52}>+ oko 700 dinara</Chip></Pop>
    </Zone>
  );
};

export const BigStat: React.FC<{value: number; dec?: number; pre?: string; suf?: string; label: string; kicker?: string; at: number; color?: string; side?: 'left' | 'center'}> = ({value, dec = 1, pre = '', suf = '%', label, kicker, at, color = C.volt, side = 'left'}) => (
  <Zone side={side}>
    {kicker && <Pop at={at}><Kicker color={color}>{kicker}</Kicker></Pop>}
    <Pop at={at + 4}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 260, lineHeight: 1, color, letterSpacing: -8, textShadow: '0 6px 40px rgba(0,0,0,.5)'}}>
        <span style={{whiteSpace: 'nowrap'}}><Count to={value} dec={dec} pre={pre} suf={suf === '%' ? '%' : ''} at={at + 4} d={36} />{suf !== '%' && <span style={{fontSize: 110, letterSpacing: -2}}>{suf}</span>}</span>
      </div>
    </Pop>
    <Pop at={at + 18}><Line size={58} weight={700} style={{maxWidth: 1100}}>{label}</Line></Pop>
  </Zone>
);

// Niz rečenica koje se pojavljuju na vreme
export const Lines: React.FC<{kicker?: string; kColor?: string; items: {t: React.ReactNode; at: number; size?: number; color?: string}[]; side?: 'left' | 'center' | 'right'}> = ({kicker, kColor, items, side = 'left'}) => (
  <Zone side={side}>
    {kicker && <Pop at={Math.max(0, items[0].at - 6)}><Kicker color={kColor}>{kicker}</Kicker></Pop>}
    {items.map((it, i) => (
      <Pop key={i} at={it.at}><Line size={it.size ?? 86} color={it.color}>{it.t}</Line></Pop>
    ))}
  </Zone>
);

export const TwoSides: React.FC<{a: [string, string, number]; b: [string, string, number]}> = ({a, b}) => (
  <Zone side="center">
    <div style={{display: 'flex', gap: 60, alignItems: 'stretch'}}>
      {[a, b].map(([who, what, at], i) => (
        <Pop key={i} at={at} dx={i ? 80 : -80} dy={0}>
          <Card w={640} accent={i ? C.red : C.blue} style={{height: 300}}>
            <div style={{fontWeight: 800, fontSize: 34, letterSpacing: 5, color: C.mute}}>{who}</div>
            <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 76, lineHeight: 1.05, marginTop: 22, letterSpacing: -2}}>{what}</div>
          </Card>
        </Pop>
      ))}
    </div>
  </Zone>
);

export const ThreeCols: React.FC<{items: [string, string, string, number][]}> = ({items}) => (
  <Zone side="center">
    <div style={{display: 'flex', gap: 40}}>
      {items.map(([mark, title, sub, at], i) => (
        <Pop key={i} at={at}>
          <Card w={500} accent={[C.green, C.volt, C.mute][i]} style={{height: 340}}>
            <div style={{fontFamily: F.disp, fontSize: 110, fontWeight: 900, lineHeight: 1, color: [C.green, '#B08D00', C.mute][i]}}>{mark}</div>
            <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 58, marginTop: 20, letterSpacing: -1}}>{title}</div>
            <div style={{fontSize: 32, color: C.mute, marginTop: 10, fontWeight: 600}}>{sub}</div>
          </Card>
        </Pop>
      ))}
    </div>
  </Zone>
);

export const Stamp: React.FC<{text: string; at: number; sub?: string; subAt?: number}> = ({text, at, sub, subAt = at + 60}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 10);
  return (
    <Zone side="center">
      <div style={{opacity: p, transform: `rotate(-4deg) scale(${2 - p})`, border: `10px solid ${C.red}`, color: C.red, background: 'rgba(243,239,230,.94)', fontFamily: F.disp, fontWeight: 900, fontSize: 112, letterSpacing: 2, padding: '18px 60px', borderRadius: 10}}>{text}</div>
      {sub && <Pop at={subAt}><Line size={54} weight={700} style={{marginTop: 50}}>{sub}</Line></Pop>}
    </Zone>
  );
};

// Krug sa odbrojavanjem roka
export const Deadline: React.FC<{days: string; label: string; at: number; head?: React.ReactNode; headAt?: number}> = ({days, label, at, head, headAt = 0}) => {
  const f = useCurrentFrame();
  const p = clampI(f, [at, at + 90], [0, 1]);
  const R = 170, L = 2 * Math.PI * R;
  return (
    <Zone side="left">
      {head && <Pop at={headAt}>{head}</Pop>}
      <Pop at={at}>
        <div style={{display: 'flex', alignItems: 'center', gap: 60}}>
          <svg width={400} height={400}>
            <circle cx={200} cy={200} r={R} stroke="rgba(255,255,255,.2)" strokeWidth={26} fill="none" />
            <circle cx={200} cy={200} r={R} stroke={C.volt} strokeWidth={26} fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - p)} transform="rotate(-90 200 200)" />
            <text x={200} y={225} textAnchor="middle" fontFamily="Inter Display" fontWeight={900} fontSize={110} fill="#fff">{days}</text>
          </svg>
          <Line size={64} style={{maxWidth: 560}}>{label}</Line>
        </div>
      </Pop>
    </Zone>
  );
};

export const Reason: React.FC<{n: string; title: string; detail?: React.ReactNode; at: number; detailAt?: number; kickerAt?: number}> = ({n, title, detail, at, detailAt = at + 60, kickerAt}) => (
  <Zone side="left">
    {kickerAt !== undefined && <Pop at={kickerAt}><Kicker>EPS navodi tri razloga</Kicker></Pop>}
    <Pop at={at}>
      <div style={{display: 'flex', alignItems: 'flex-start', gap: 40}}>
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 200, lineHeight: .85, color: C.volt}}>{n}</div>
        <Line size={80} style={{maxWidth: 900, paddingTop: 6}}>{title}</Line>
      </div>
    </Pop>
    {detail && <Pop at={detailAt}><div style={{marginLeft: 150}}>{detail}</div></Pop>}
  </Zone>
);

export const Pie: React.FC<{pct: number; at: number; label: string; sub?: string; subAt?: number}> = ({pct, at, label, sub, subAt = at + 90}) => {
  const f = useCurrentFrame();
  const p = clampI(f, [at, at + 40], [0, pct / 100]);
  const R = 180; const a = p * 2 * Math.PI;
  const x = 200 + R * Math.sin(a), y = 200 - R * Math.cos(a);
  return (
    <Zone side="left">
      <Pop at={at - 10}><Kicker>Drugi razlog: uvoz</Kicker></Pop>
      <div style={{display: 'flex', alignItems: 'center', gap: 60}}>
        <Pop at={at}>
          <svg width={400} height={400}>
            <circle cx={200} cy={200} r={R} fill="rgba(243,239,230,.9)" />
            {p > 0 && <path d={`M200,200 L200,${200 - R} A${R},${R} 0 ${a > Math.PI ? 1 : 0} 1 ${x},${y} Z`} fill={C.red} />}
          </svg>
        </Pop>
        <div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
          <Pop at={at + 10}><Line size={76}>{label}</Line></Pop>
          {sub && <Pop at={subAt}><Chip size={44}>{sub}</Chip></Pop>}
        </div>
      </div>
    </Zone>
  );
};

export const Fork: React.FC<{a: string; b: string; at: number; bAt: number}> = ({a, b, at, bAt}) => (
  <Zone side="center">
    <Pop at={at - 8}><Kicker>EPS kaže</Kicker></Pop>
    <div style={{display: 'flex', alignItems: 'center', gap: 50}}>
      <Pop at={at} dx={-60} dy={0}><Card w={600} accent={C.red}><div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 70, letterSpacing: -1}}>{a}</div></Card></Pop>
      <Pop at={at + 14} dy={0}><Line size={70} color={C.volt}>ili</Line></Pop>
      <Pop at={bAt} dx={60} dy={0}><Card w={600} accent={C.blue}><div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 70, letterSpacing: -1}}>{b}</div></Card></Pop>
    </div>
  </Zone>
);

// Dva stuba: poslednje poskupljenje i traženo
export const History: React.FC<{at: number; bAt: number; xAt: number}> = ({at, bAt, xAt}) => {
  const f = useCurrentFrame();
  const h1 = clampI(f, [at, at + 30], [0, 6.6 * 22]);
  const h2 = clampI(f, [bAt, bAt + 40], [0, 21.8 * 22]);
  const bar = (h: number, col: string, val: string, lab: string) => (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: 640, width: 300}}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 80, color: C.white, marginBottom: 12, opacity: h > 10 ? 1 : 0}}>{val}</div>
      <div style={{width: 220, height: h, background: col, borderRadius: '6px 6px 0 0'}} />
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 32, color: C.white, marginTop: 18, textAlign: 'center'}}>{lab}</div>
    </div>
  );
  return (
    <Zone side="left">
      <Pop at={at - 10}><Kicker>Poskupljenja struje za domaćinstva</Kicker></Pop>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 80}}>
        {bar(h1, 'rgba(243,239,230,.85)', '+6,6%', '1. 10. 2025.')}
        {bar(h2, C.red, '+21,8%', 'zahtev EPS-a')}
        <Pop at={xAt}><div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 200, color: C.volt, paddingBottom: 140}}>3×</div></Pop>
      </div>
    </Zone>
  );
};

export const LowerThird: React.FC<{name: string; role: string; at: number; quote?: string; qAt?: number}> = ({name, role, at, quote, qAt = at + 20}) => {
  const f = useCurrentFrame();
  const w = clampI(f, [at, at + 16], [0, 1]);
  return (
    <>
      {quote && <Zone side="left"><Pop at={qAt}><Line size={96} style={{maxWidth: 1200}}>„{quote}"</Line></Pop></Zone>}
      <div style={{position: 'absolute', left: 140, bottom: 130, display: 'flex', alignItems: 'stretch', clipPath: `inset(0 ${(1 - w) * 100}% 0 0)`}}>
        <div style={{width: 14, background: C.volt}} />
        <div style={{background: C.paper, padding: '18px 34px', fontFamily: F.sans}}>
          <div style={{fontWeight: 900, fontSize: 46, color: C.ink}}>{name}</div>
          <div style={{fontWeight: 600, fontSize: 30, color: C.mute}}>{role}</div>
        </div>
      </div>
    </>
  );
};

// 7 milijardi naspram 15, razlika 8
export const Gap: React.FC<{at: number; bAt: number; gAt: number}> = ({at, bAt, gAt}) => {
  const f = useCurrentFrame();
  const U = 72;
  const w1 = clampI(f, [at, at + 30], [0, 7 * U]);
  const w2 = clampI(f, [bAt, bAt + 36], [0, 15 * U]);
  const g = ease(f, gAt, 18);
  const row = (w: number, col: string, who: string, val: string, a: number) => (
    <Pop at={a}>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: C.white, marginBottom: 10}}>{who}</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <div style={{width: w, height: 90, background: col, borderRadius: 4}} />
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 70, color: C.white}}>{val}</div>
      </div>
    </Pop>
  );
  return (
    <Zone side="left" w={1500}>
      {row(w1, C.blue, 'Država daje', '7 mlrd', at)}
      {row(w2, C.red, 'EPS traži', '15 mlrd', bAt)}
      <div style={{position: 'relative', height: 120, opacity: g}}>
        <div style={{position: 'absolute', left: 7 * U, width: 8 * U, top: 10, height: 30, borderLeft: `6px solid ${C.volt}`, borderRight: `6px solid ${C.volt}`, borderBottom: `6px solid ${C.volt}`}} />
        <div style={{position: 'absolute', left: 7 * U, width: 8 * U, top: 52, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 58, color: C.volt}}>razlika: 8 milijardi</div>
      </div>
    </Zone>
  );
};

// Tri zone potrošnje
export const Zones: React.FC<{gAt: number; bAt: number; rAt: number; head?: string; headAt?: number}> = ({gAt, bAt, rAt, head, headAt = 0}) => {
  const f = useCurrentFrame();
  const S = 1500 / 1500; // px po kWh
  const seg = (from: number, to: number, col: string, a: number, label: string, sub: string) => {
    const w = clampI(f, [a, a + 24], [0, (to - from) * S]);
    return (
      <div style={{position: 'absolute', left: from * S, top: 0}}>
        <div style={{width: w, height: 120, background: col}} />
        <div style={{opacity: ease(f, a + 10), marginTop: 20, fontFamily: F.sans, color: C.white, width: (to - from) * S - 30}}>
          <div style={{fontWeight: 900, fontSize: 46}}>{label}</div>
          <div style={{fontWeight: 600, fontSize: 30, opacity: .85}}>{sub}</div>
        </div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: 210, top: 300, width: 1500}}>
      {head && <Pop at={headAt} style={{position: 'absolute', top: -130}}><Kicker>{head}</Kicker></Pop>}
      <div style={{position: 'relative', height: 300}}>
        {seg(0, 350, C.green, gAt, 'ZELENA', 'do 350 kWh, najjeftinija')}
        {seg(350, 1200, C.blue, bAt, 'PLAVA', '350–1.200 kWh, oko 50% skuplja')}
        {seg(1200, 1500, C.red, rAt, 'CRVENA', 'preko 1.200 kWh, 3× skuplja')}
      </div>
    </div>
  );
};

export const PriceStack: React.FC<{at: number; bAt: number; rAt: number}> = ({at, bAt, rAt}) => {
  const f = useCurrentFrame();
  const blk = (h: number, col: string, txt: string, a: number) => {
    const p = ease(f, a, 16);
    return <div style={{height: h * p, background: col, color: C.ink, fontFamily: F.sans, fontWeight: 800, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>{txt}</div>;
  };
  return (
    <Zone side="left" w={1600}>
      <Pop at={at - 8}><Kicker>Šta je u ceni jednog kilovat-sata</Kicker></Pop>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 70}}>
        <div style={{width: 380, display: 'flex', flexDirection: 'column-reverse'}}>
          {blk(380, C.paper, 'cena struje', at)}
          {blk(60, C.volt, '+ akciza 7,5%', at + 30)}
          {blk(110, '#FF8A7A', '+ PDV 20%', bAt)}
        </div>
        <Pop at={rAt}>
          <div style={{fontFamily: F.disp, fontWeight: 900, color: C.white, fontSize: 170, lineHeight: 1}}>≈ 11 din</div>
          <Line size={50} weight={700}>za kWh u zelenoj zoni</Line>
        </Pop>
      </div>
    </Zone>
  );
};

export const House: React.FC<{title: string; sub: string; kwh: number; before: number; after: number; at: number; bAt: number; aAt: number; dAt: number; diff: string}> = ({title, sub, kwh, before, after, at, bAt, aAt, dAt, diff}) => {
  const f = useCurrentFrame();
  const fill = clampI(f, [at + 10, at + 50], [0, kwh]);
  const max = 1400;
  return (
    <Zone side="left" w={1000}>
      <Pop at={at}>
        <Card w={980} style={{padding: '40px 50px'}}>
          <div style={{fontWeight: 900, fontSize: 36, letterSpacing: 4, color: C.mute}}>{title}</div>
          <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 64, marginTop: 6}}>{sub}</div>
          <div style={{position: 'relative', height: 34, marginTop: 28, background: C.paper2}}>
            <div style={{position: 'absolute', left: 0, width: `${(Math.min(fill, 350) / max) * 100}%`, height: '100%', background: C.green}} />
            {fill > 350 && <div style={{position: 'absolute', left: `${(350 / max) * 100}%`, width: `${((Math.min(fill, 1200) - 350) / max) * 100}%`, height: '100%', background: C.blue}} />}
            {fill > 1200 && <div style={{position: 'absolute', left: `${(1200 / max) * 100}%`, width: `${((fill - 1200) / max) * 100}%`, height: '100%', background: C.red}} />}
          </div>
          <div style={{fontWeight: 700, fontSize: 30, color: C.mute, marginTop: 10}}>{num(Math.round(fill / 10) * 10)} kWh mesečno</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 40, marginTop: 30, fontFamily: F.disp, fontWeight: 900}}>
            <div style={{opacity: ease(f, bAt), fontSize: 30, color: C.mute}}>SADA<div style={{fontSize: 84, color: C.ink}}>{num(before)}</div></div>
            <div style={{opacity: ease(f, aAt), fontSize: 84, color: C.mute}}>→</div>
            <div style={{opacity: ease(f, aAt), fontSize: 30, color: C.mute}}>POSLE<div style={{fontSize: 84, color: C.red}}><Count from={before} to={after} at={aAt} d={30} /></div></div>
            <div style={{opacity: ease(f, aAt), fontSize: 30, color: C.mute}}>din</div>
          </div>
        </Card>
      </Pop>
      <Pop at={dAt}><Chip bg={C.red} color={C.white} size={56}>{diff}</Chip></Pop>
    </Zone>
  );
};

export const Akciza: React.FC<{at: number; euAt: number; noteAt: number}> = ({at, euAt, noteAt}) => {
  const f = useCurrentFrame();
  const w = clampI(f, [at + 40, at + 80], [7.5, 2]);
  return (
    <Zone side="left">
      <Pop at={at - 6}><Kicker>Predlog: manja akciza</Kicker></Pop>
      <Pop at={at}>
        <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
          <div style={{width: w * 120, height: 110, background: C.volt, transition: 'none'}} />
          <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 130, color: C.white}}>{num(w, 1)}%</div>
        </div>
      </Pop>
      <Pop at={euAt}><Line size={56} weight={700}>Viša nego u mnogim zemljama EU</Line></Pop>
      <Pop at={noteAt}><Chip bg={C.paper} size={44}>Za sada samo predlog</Chip></Pop>
    </Zone>
  );
};

export const Outcomes: React.FC<{items: [string, string, number][]; head: number}> = ({items, head}) => (
  <Zone side="center">
    <Pop at={head}><Kicker>Tri moguća ishoda</Kicker></Pop>
    <div style={{display: 'flex', gap: 40, marginTop: 10}}>
      {items.map(([t, s, at], i) => (
        <Pop key={i} at={at}>
          <Card w={500} accent={[C.red, C.volt, C.green][i]} style={{height: 330, textAlign: 'left'}}>
            <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 62, lineHeight: 1.05, letterSpacing: -1}}>{t}</div>
            <div style={{fontSize: 32, fontWeight: 600, color: C.mute, marginTop: 18}}>{s}</div>
          </Card>
        </Pop>
      ))}
    </div>
  </Zone>
);

export const KnowDont: React.FC<{yes: [string, number][]; no: [string, number][]}> = ({yes, no}) => {
  const col = (title: string, color: string, mark: string, list: [string, number][]) => (
    <div style={{width: 760}}>
      <Pop at={list[0][1] - 6}><div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, letterSpacing: 5, color, marginBottom: 24}}>{title}</div></Pop>
      {list.map(([t, at], i) => (
        <Pop key={i} at={at}>
          <div style={{display: 'flex', gap: 22, alignItems: 'flex-start', marginBottom: 22}}>
            <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 52, color, width: 50}}>{mark}</div>
            <Line size={50} weight={700}>{t}</Line>
          </div>
        </Pop>
      ))}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 140, right: 140, top: 170, display: 'flex', gap: 120}}>
      {col('ZNAMO', '#6FD08C', '✓', yes)}
      {col('NE ZNAMO', C.volt, '?', no)}
    </div>
  );
};

export const Discount: React.FC<{at: number; chipsAt: number}> = ({at, chipsAt}) => (
  <Zone side="left">
    <Pop at={at}><Kicker>Status energetski ugroženog kupca</Kicker></Pop>
    <Pop at={at + 8}><Line size={84}>Manji račun za struju</Line></Pop>
    <div style={{display: 'flex', gap: 30, marginTop: 10}}>
      {['−20%', '−30%', '−40%'].map((t, i) => (
        <Pop key={t} at={chipsAt + i * 18}><Chip size={84} bg={[C.paper, C.volt, '#6FD08C'][i]}>{t}</Chip></Pop>
      ))}
    </div>
    <Pop at={chipsAt + 70}><Line size={42} weight={600}>zavisno od broja članova domaćinstva</Line></Pop>
  </Zone>
);

export const Checklist: React.FC<{head: string; headAt: number; items: [string, number][]}> = ({head, headAt, items}) => (
  <Zone side="left">
    <Pop at={headAt}><Line size={80}>{head}</Line></Pop>
    <div style={{marginTop: 10}}>
      {items.map(([t, at]) => (
        <Pop key={t} at={at}>
          <div style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 20}}>
            <div style={{width: 54, height: 54, background: C.volt, color: C.ink, fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, fontFamily: F.sans}}>✓</div>
            <Line size={56} weight={700}>{t}</Line>
          </div>
        </Pop>
      ))}
    </div>
  </Zone>
);

export const Limit350: React.FC<{at: number; bAt: number}> = ({at, bAt}) => {
  const f = useCurrentFrame();
  const v = clampI(f, [at, at + 60], [0, 350]);
  return (
    <Zone side="left">
      <Pop at={at - 6}><Kicker color={C.green}>Granica zelene zone</Kicker></Pop>
      <Pop at={at}>
        <div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 200, color: C.white, background: 'rgba(0,0,0,.55)', padding: '10px 40px', borderRadius: 8, border: `6px solid ${v >= 349 ? C.green : '#555'}`}}>
          {String(Math.round(v)).padStart(4, '0')}<span style={{fontSize: 80}}> kWh</span>
        </div>
      </Pop>
      <Pop at={bAt}><Chip bg={C.blue} color={C.white} size={52}>posle toga: oko 50% skuplje</Chip></Pop>
    </Zone>
  );
};

export const CTA: React.FC<{at: number; logoAt: number}> = ({at, logoAt}) => (
  <Zone side="center">
    <Pop at={at}><Line size={96}>Koliki vam je bio</Line></Pop>
    <Pop at={at + 10}><Line size={96} color={C.volt}>poslednji račun za struju?</Line></Pop>
    <Pop at={at + 30}><Line size={46} weight={600}>Napišite u komentarima ↓</Line></Pop>
    <Pop at={logoAt}><Img src={staticFile('logo.png')} style={{width: 150, height: 150, marginTop: 40, borderRadius: 75}} /></Pop>
  </Zone>
);
