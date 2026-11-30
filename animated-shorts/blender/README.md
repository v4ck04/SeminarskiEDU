# Blender render

The same video (same characters, sets, camera, timing) rendered by Blender instead of the browser: a real sun with
soft ray-traced shadows, sky light and EEVEE anti-aliasing. The 2D cut-out characters stay exactly as they are.

1. `npm run blender-export` (with `VIDEO` set): plays the video once in Chrome and writes the scene to `out/blender/<id>/scene`
   (geometries, textures, materials, and per frame: camera, sun, every object's position). Takes ~5-15 min.
2. `npm run overlay`: renders the captions, the like/subscribe card and the fades as PNGs with transparency.
3. `blender\render_windows.bat` (Windows) or
   `blender -b -P blender/render_blender.py -- out/blender/<id>` then `blender -b -P blender/finish_blender.py -- out/blender/<id>`.
   Frames are written to `out/blender/<id>/frames`; frames already there are skipped, so the render can be stopped and resumed.
   The finish step writes `out/blender/<id>/final.mp4`.

Options for render_blender.py: `--engine eevee|cycles` (default eevee), `--samples 32`, `--scale 100` (percent),
`--from N --to M` (frame range).
