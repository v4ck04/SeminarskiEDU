import {Composition} from 'remotion';
import {Lufi, FPS, DUR} from './Lufi';
export const Root: React.FC = () => (
  <Composition id="Lufi" component={Lufi} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
