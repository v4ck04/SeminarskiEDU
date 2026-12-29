import {Composition} from 'remotion';
import {Granule, FPS, DUR} from './Granule';
export const Root: React.FC = () => (
  <Composition id="Granule" component={Granule} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
