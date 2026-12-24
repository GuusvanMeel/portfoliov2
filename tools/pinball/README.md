# The pinball program

`public/pinball/` is 3D Pinball for Windows - Space Cadet, built for the browser. This folder is only needed to build it again;
the site, the pipeline and Vercel use the files that are already there.

- **Program**: [k4zmu2a/SpaceCadetPinball](https://github.com/k4zmu2a/SpaceCadetPinball) at commit
  `cb9b7b886244a27773f66b0b19fdc2998392565e`, © Andrey Muzychenko, MIT licence (`public/pinball/LICENSE.txt`).
- **Table, pictures and sounds**: of the original game, © Microsoft, Maxis and Cinematronics. No licence covers them.
- **Compiler**: Emscripten 4.0.18.

## What `web.patch` changes

- The browser calls the program for every picture; it never waits.
- The menus, dialogs, keys for settings and high scores of the original are off. The site has its own.
- `web.cpp` gives the site: new game, pause, sound, points, and a function for tests that plays on without drawing. It tells the
  site when the first picture is there and when a round ends.
- The left and right arrows work the flippers too.
- The program only hears the keys of its own canvas.
- The plunger touches the ball for 100 ms instead of 25 ms, because a ball that lies still was often missed.
- "New game" switches off cheats that would go on in the next round.

## Build

1. Make an empty folder and copy the folder `SpaceCadetPinball/` of the source into it as `source/`, with Unix line endings.
2. `patch -p1 -d source < web.patch`
3. Put `PINBALL.DAT` and the `SOUND*.WAV` files of the original game in `data/`.
4. `bash build.sh`, and copy `out/pinball.js`, `out/pinball.wasm` and `out/pinball.data` to `public/pinball/`.
5. Run `npx vitest run --browser.headless features/pinball components/apps/PinballApp`: it plays the new program. When a file got another
   size, change it in `features/pinball/pinballTable.ts`; the progress needs it.
