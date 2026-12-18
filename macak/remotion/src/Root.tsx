import {Composition} from 'remotion';
import {Macak, FPS, DUR} from './Macak';
export const Root: React.FC = () => (
  <Composition id="Macak" component={Macak} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
