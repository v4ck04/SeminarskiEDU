import {Composition} from 'remotion';
import {Lazne, FPS, DUR} from './Lazne';
export const Root: React.FC = () => (
  <Composition id="Lazne" component={Lazne} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
