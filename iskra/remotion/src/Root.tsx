import {Composition} from 'remotion';
import {Iskra, FPS, DUR} from './Iskra';
export const Root: React.FC = () => (
  <Composition id="Iskra" component={Iskra} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
