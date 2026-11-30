// Registers the video chosen by the VIDEO env var (render.command asks). Story = src/videos/<VIDEO>/.
import {Composition} from 'remotion';
import {Video, TOTAL} from './engine/render/Video';
export const Root = () => (<>
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="Preview" component={Video} durationInFrames={TOTAL} fps={30} width={540} height={960} />
  {/* Blender bridge: BlenderDump = scene export (tools/blender_export.mjs), Overlay = captions / HUD / popups on alpha */}
  <Composition id="BlenderDump" component={Video} durationInFrames={TOTAL} fps={30} width={216} height={384} defaultProps={{mode: 'dump' as const, dumpUrl: ''}} />
  <Composition id="Overlay" component={Video} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{mode: 'overlay' as const}} />
</>);
