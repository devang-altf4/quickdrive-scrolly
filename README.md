# Quick Drive Journey

Site B is a Vite, React 19, TypeScript and GSAP rental site. Its five-chapter film uses an image sequence, a sticky canvas stage and scroll-controlled playback. The local placeholder is ready to scrub as soon as the site loads.

## Run locally

Use Node.js 20.19+ or 22.12+ and run these commands from `site-scrolly`.

```sh
npm ci
npm run dev
```

Open [http://127.0.0.1:4191](http://127.0.0.1:4191). The dev server uses strict port 4191.

```sh
npm run build
npm run preview
```

The build checks TypeScript and writes the production output to `dist/`. The preview uses port 4191 as well.

## Film media

The bundled public media is a procedural test film. It includes a moving perspective grid, chapter cues and a frame counter so forward and reverse scrubbing can be checked by eye. Each orientation has 190 frames and the zero-based chapter starts are `[0, 38, 76, 114, 152]`. To regenerate it, run `npm run film:placeholder`.

For the production film, place these 16:9, 1080p, 24 fps clips in the shared assets folder, in journey order:

- `../assets/flow-videos/scroll-s1.mp4` — Land
- `../assets/flow-videos/scroll-s2.mp4` — Pick up
- `../assets/flow-videos/scroll-s3.mp4` — Drive
- `../assets/flow-videos/scroll-s4.mp4` — Anywhere
- `../assets/flow-videos/scroll-s5.mp4` — Arrive

With Bash, FFmpeg (built with libwebp), and FFprobe on PATH, run `bash scripts/build-film.sh` from `site-scrolly`. On Windows, use Git Bash with FFmpeg available there. The script drops the duplicated opening frame from clips 2–5, crops to the upper-left 94% of each image, then exports both orientations at WebP quality 72. Five exact 8-second clips at 24 fps give 956 frames per orientation, with approximately 192 source frames per chapter. The actual counts and chapter boundaries come from the supplied clips. The existing film is replaced after export and count validation.

The site expects the following paths under `public`.

- `film/landscape/f_0001.webp` onward at 1600 × 900
- `film/portrait/f_0001.webp` onward at 720 × 1280
- `film/poster.webp`
- `film/manifest.json` with `count`, `w`, `h` and zero-based `chapterStarts` for each orientation, plus the public `poster` path

Reduced-motion and low-resource devices get a poster and regular chapter sections. A missing manifest or unusable opening sequence also falls back to the static journey. The poster has a gradient backdrop if the image is missing.

## Client content and booking

The fleet, brand and team assets are local. `npm run assets` copies the originals from `../client-data/` and makes 800w and 1600w WebP fleet variants using Sharp. Fleet prices, branch details and reviews follow `../client-data/CONTENT.md` and its flags. The five branch listings share the supplied reservations number and business hours.

The enquiry form opens a WhatsApp message with the selected car, plan, emirate, dates and contact details. The customer sends the message in WhatsApp. The site has no enquiry backend.
