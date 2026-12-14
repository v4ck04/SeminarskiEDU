# Quality control (final render)

| Check | Result |
|---|---|
| Format | 1280×720, 23.976 fps (24000/1001), H.264 + AAC 48 kHz, 3:51.90 (reference 3:57.26) |
| Frames | 5,559 rendered, no missing assets (HyperFrames check: 0 errors) |
| Black frames | One 0.21 s black beat at 0:17.39, the end of the logo bumper (deliberate, the reference has the same beat at 0:16.35) |
| Loudness | −16.0 LUFS integrated, −1.4 dBTP (two-pass EBU R128). VO is the only bed under speech, as in the reference (its noise floor is about −60 dB, so there's no music under the talking) |
| VO sync | Final audio re-transcribed with Whisper. Key words land within ±0.1 s of where their graphics are keyed ("Africa" −0.07, "Denisovans" −0.09, "gorillas" −0.04, "Twitter" −0.04) |
| Subtitles | 125 cues, numbers written as numerals, pronunciation gag spelled "Neanderthals / Neandertals" |
| Cut rhythm | 41 camera shots vs. 44 in the reference (3 reference micro-shots under 0.2 s were bumper or transition frames). Every reference punch-in is mapped to the same word |
| Fixed during QC | Stray shape on the shoulder, duplicate opening shot, backdrop edges showing on loose wides, big numbers clipping at the top of the frame, gorilla badge overlapping "ON GORILLAS" |

Contact sheets of the final video, every 2 s, are in `docs/qc/` for side-by-side comparison with `analysis/sheet_*.png`.
