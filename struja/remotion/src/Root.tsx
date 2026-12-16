import {Composition} from 'remotion';
import {z} from 'zod';
import {Film, FPS, TOTAL} from './Film';

export const schema = z.object({
  showSources: z.boolean(),
});

export const Root = () => (
  <Composition
    id="Struja"
    component={Film}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1920}
    height={1080}
    schema={schema}
    defaultProps={{showSources: true}}
  />
);
