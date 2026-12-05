// Registers the video chosen by the VIDEO env var (render.command asks). Story = src/videos/<VIDEO>/.
import {Composition} from 'remotion';
import {Video, TOTAL} from './engine/render/Video';
import * as STORY_LOOK from '@story/look';
const WIDE = !!(STORY_LOOK as any).WIDE, W = WIDE ? 1920 : 1080, H = WIDE ? 1080 : 1920;
export const Root = () => (<>
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} width={W} height={H} />
  <Composition id="Preview" component={Video} durationInFrames={TOTAL} fps={30} width={W / 2} height={H / 2} />
  {/* Blender bridge: BlenderDump = scene export (tools/blender_export.mjs), Overlay = captions / HUD / popups on alpha */}
  <Composition id="BlenderDump" component={Video} durationInFrames={TOTAL} fps={30} width={WIDE ? 384 : 216} height={WIDE ? 216 : 384} defaultProps={{mode: 'dump' as const, dumpUrl: ''}} />
  <Composition id="Overlay" component={Video} durationInFrames={TOTAL} fps={30} width={W} height={H} defaultProps={{mode: 'overlay' as const}} />
</>);
