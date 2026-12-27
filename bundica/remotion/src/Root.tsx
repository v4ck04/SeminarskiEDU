import {Composition} from 'remotion';
import {Bundica, FPS, DUR} from './Bundica';
export const Root: React.FC = () => (
  <Composition id="Bundica" component={Bundica} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
