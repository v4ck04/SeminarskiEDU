# Final video in Blender's sequencer: Blender frames + the 2D overlay (captions / HUD / popups, PNG with alpha) + the audio.
#   blender -b -P blender/finish_blender.py -- out/blender/<id>        ->  out/blender/<id>/final.mp4
import bpy, sys, os, json
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
D = os.path.abspath(argv[0] if argv else 'out/blender/07_junk')
info = json.load(open(os.path.join(D, 'scene', 'info.json')))
FR, OV, AU = os.path.join(D, 'frames'), os.path.join(D, 'overlay'), os.path.join(D, 'audio.wav')
for cand in (os.path.join('public', info['video'], 'soundtrack.wav'), os.path.join('public', info['video'], 'voice.wav')):   # newest mix wins
    if os.path.exists(cand): AU = os.path.abspath(cand); break
have = set(f for f in os.listdir(FR) if f.endswith('.png'))
frames = []
for i in range(info['from'], info['to'] + 1):   # contiguous from the first frame; stop at the first gap
    n = 'f%05d.png' % i
    if n not in have: break
    frames.append(n)
if len(frames) < info['to'] - info['from'] + 1: print('WARNING: Blender frames stop at', len(frames), '- run render_blender.py again to finish the rest')
ovs = (sorted(f for f in os.listdir(OV) if f.endswith('.png')) if os.path.isdir(OV) else [])[:len(frames)]
print(len(frames), 'Blender frames,', len(ovs), 'overlay frames')
sc = bpy.context.scene
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage, sc.render.fps = info['width'], info['height'], 100, info['fps']
try: sc.view_settings.view_transform = 'Standard'
except Exception: pass
sc.sequence_editor_create(); ed = sc.sequence_editor
strips = ed.strips if hasattr(ed, 'strips') else ed.sequences
def img_strip(name, folder, files, ch):
    try: s = strips.new_image(name=name, filepath=os.path.join(folder, files[0]), channel=ch, frame_start=1, fit_method='FIT')
    except TypeError: s = strips.new_image(name=name, filepath=os.path.join(folder, files[0]), channel=ch, frame_start=1)
    for f in files[1:]: s.elements.append(f)
    return s
base = img_strip('blender', FR, frames, 1)
if ovs:
    ov = img_strip('overlay', OV, ovs, 2); ov.blend_type = 'ALPHA_OVER'
    try: ov.alpha_mode = 'STRAIGHT'
    except Exception: pass
if os.path.exists(AU): strips.new_sound(name='audio', filepath=AU, channel=3, frame_start=1)
sc.frame_start, sc.frame_end = 1, len(frames)
out = os.path.join(D, 'final.mp4')
try:
    sc.render.image_settings.file_format = 'FFMPEG'; ff = sc.render.ffmpeg
    ff.format, ff.codec, ff.constant_rate_factor, ff.ffmpeg_preset, ff.audio_codec, ff.audio_bitrate = 'MPEG4', 'H264', 'HIGH', 'GOOD', 'AAC', 256
    sc.render.filepath = out
except Exception as e:   # a Blender build without FFMPEG: write a PNG sequence instead
    print('no FFMPEG in this Blender build (', e, ') -> PNG sequence'); sc.render.image_settings.file_format = 'PNG'; out = os.path.join(D, 'final_png', 'f'); sc.render.filepath = out
sc.render.use_sequencer = True
bpy.ops.render.render(animation=True)
print('done ->', out)
