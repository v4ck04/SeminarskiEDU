import {Composition} from 'remotion';
import {Gile, FPS, DUR} from './Gile';
export const Root: React.FC = () => (
  <Composition id="Gile" component={Gile} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
