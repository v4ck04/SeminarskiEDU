import {Composition} from 'remotion';
import {Garic, DUR, FPS} from './Garic';
export const Root = () => <Composition id="Garic" component={Garic} durationInFrames={DUR * FPS} fps={FPS} width={1920} height={1080} />;
