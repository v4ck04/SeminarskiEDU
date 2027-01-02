import {Composition} from 'remotion';
import {Tri, FPS, DUR} from './Tri';
import {Short, SH, len} from './Shorts';
export const Root: React.FC = () => <><Composition id="Tri" component={Tri} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1920} height={1080} />{Object.keys(SH).map((k) => <Composition key={k} id={k} component={Short} defaultProps={{k}} durationInFrames={len(k)} fps={30} width={1080} height={1920} />)}</>;
