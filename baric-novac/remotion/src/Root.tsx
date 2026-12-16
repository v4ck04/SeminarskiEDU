import {Composition} from 'remotion';
import {Novac, FPS, DUR} from './Novac';
export const Root: React.FC = () => (
  <Composition id="Novac" component={Novac} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
