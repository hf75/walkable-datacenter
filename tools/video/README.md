# Recording a presentation video (e.g. for X / social media)

The video is rendered **frame by frame** with fixed time steps (1920 × 1080, 60 fps), so it always plays smoothly,
no matter how fast the computer is. Camera moves, captions and cuts are defined in a **plan** (`wip-x.js`).
The music is synthesized (`music.js`), so there are no third-party rights involved.

## Steps
1. Start the app (`node tools/serve.mjs`) and open it in the browser.
2. Start the capture server. Pick an output folder outside of cloud-synced folders, because the frames need about 1 GB:
   ```
   node tools/video/capture-server.mjs C:\temp\video-wip
   ```
3. In the browser console (F12), generate the music and start the recording:
   ```js
   const { renderMusic } = await import('./tools/video/music.js');
   await fetch('http://127.0.0.1:8790/audio', { method: 'POST', body: await renderMusic({ duration: 62, bpm: 120 }) });
   const { Director } = await import('./tools/video/director.js');
   const { plan } = await import('./tools/video/wip-x.js');
   const d = new Director(rzApp, plan); d.record();      // progress: d.progress
   ```
   For a single frame as a check, use `d.preview(seconds)`. It shows the scene in the window; reload the page afterwards.
4. Create the MP4 for X (H.264, AAC, `faststart`):
   ```
   ffmpeg -framerate 60 -i C:\temp\video-wip\frames\f_%05d.jpg -i C:\temp\video-wip\music.wav ^
     -vf "scale=in_range=pc:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 20 -profile:v high ^
     -c:a aac -b:a 192k -shortest -movflags +faststart wip.mp4
   ```

## Writing your own plan
A shot looks like this:

```js
{ t0, dur,
  cam: [[x, y, z], …], look: [[x, y, z], …],   // splines for camera and look target
  fov: [a, b],
  mode: 'walk' | 'overview',                   // 'overview' hides roof and ceilings (cutaway)
  sims: { air, water, xray },
  enter(app),
  cap: [kicker, title, subtitle] }
```

You can find coordinates in the teleport targets (`kit.location` in `js/world/*.js`), or in the console with
`rzApp.playerXZ()`.
