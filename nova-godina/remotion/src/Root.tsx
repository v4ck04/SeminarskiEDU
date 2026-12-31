import {Composition} from 'remotion';
import {Cestitka, FPS, DUR} from './Cestitka';
export const Root: React.FC = () => (
  <Composition id="Cestitka" component={Cestitka} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
);
