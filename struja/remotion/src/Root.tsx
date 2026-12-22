import {Composition} from 'remotion';
import {z} from 'zod';
import {Film, FPS, TOTAL} from './Film';
import {Short, shortFrames, Seg} from './Short';

export const schema = z.object({
  showSources: z.boolean(),
});
const shortSchema = z.object({
  segs: z.array(z.tuple([z.number(), z.number()])),
  title: z.string(),
  title2: z.string(),
});

// Shortovi: delovi dugog videa (sekunde glasa)
export const SHORTS: {id: string; segs: Seg[]; title: string; title2: string}[] = [
  {id: 'Short1-Racun', segs: [[0, 7.9], [253.6, 300.2]], title: 'Koliki će biti', title2: 'TVOJ račun za struju?'},
  {id: 'Short2-Milijarde', segs: [[8.0, 14.6], [168.6, 197.9]], title: 'Država 7, EPS 15', title2: 'milijardi. Ko plaća?'},
  {id: 'Short3-Popust', segs: [[410.9, 453.6]], title: 'Popust na struju', title2: 'do 40%. Ko ima pravo?'},
  {id: 'Short4-Ustede', segs: [[470.9, 498.2]], title: 'Kako da platiš', title2: 'manji račun za struju'},
  {id: 'Short5-Razlozi', segs: [[77.5, 117.5]], title: 'Zašto EPS traži', title2: 'veću cenu struje?'},
];

export const Root = () => (
  <>
    <Composition id="Struja" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} schema={schema} defaultProps={{showSources: true}} />
    {SHORTS.map((s) => (
      <Composition key={s.id} id={s.id} component={Short} durationInFrames={shortFrames(s.segs)} fps={FPS} width={1080} height={1920} schema={shortSchema} defaultProps={{segs: s.segs, title: s.title, title2: s.title2}} />
    ))}
  </>
);
