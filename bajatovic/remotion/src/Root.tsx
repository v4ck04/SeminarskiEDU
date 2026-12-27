import {Composition} from 'remotion';
import {Bajatovic, FPS, DUR} from './Bajatovic';
export const Root: React.FC = () => (
  <Composition id="Bajatovic" component={Bajatovic} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
