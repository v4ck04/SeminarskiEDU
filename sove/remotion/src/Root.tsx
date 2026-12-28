import {Composition} from 'remotion';
import {Sove, FPS, DUR} from './Sove';
export const Root: React.FC = () => (
  <Composition id="Sove" component={Sove} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
