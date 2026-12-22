import {Composition} from 'remotion';
import {Nikola, FPS, DUR} from './Nikola';
export const Root: React.FC = () => (
  <Composition id="Nikola" component={Nikola} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
