# motion-proof

Short vertical motion videos made with code: [Remotion](https://www.remotion.dev/) (React) renders the video with headless Chrome + ffmpeg.

## What this is

A 10 second, 702x1248 vertical proof clip: spring-entrance words, a strike-through wipe, a gradient text sweep, an animated equalizer, 3D flipping chips, and a rotating-ring end card. Arabic text is shaped by Chrome using a bundled Noto font.

## Run it locally

```bash
npm install
npx remotion render src/index.ts Proof out/proof.mp4 --codec=h264 --crf=22 --scale=0.65
```

Open the live editor (useful for tuning timings):

```bash
npm run studio
```

## Render in the cloud (free)

`.github/workflows/render.yml` renders the clip on every push and uploads `proof.mp4` as a build artifact, so no local machine is needed. GitHub Actions minutes are free for public repositories.

## How to change the video

Everything is in `src/Proof.tsx`:

- `BeatStatic`, `BeatMotion`, `BeatStack`, `BeatEnd` are the four beats. Each one fades in and out on frame ranges.
- Motion comes from `spring()` and `interpolate()` on `useCurrentFrame()`. Change the frame numbers to retime a beat.
- Text, colours and the fonts in `public/fonts` are all editable.

## Notes

- Remotion is free for individual use. Check its licence before using it inside a company with more than 3 people.
- Keep videos under 16 MB for WhatsApp: lower `--crf` value means better quality and bigger file; raise it or shorten the clip to shrink the file.
