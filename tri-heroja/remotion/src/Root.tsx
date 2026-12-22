import {Composition} from 'remotion';
import {Tri, FPS, DUR} from './Tri';
export const Root: React.FC = () => (
  <Composition id="Tri" component={Tri} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
