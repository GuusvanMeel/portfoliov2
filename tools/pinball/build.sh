#!/usr/bin/env bash
# Builds the program in public/pinball/; see README.md. Run it in an empty folder that has:
#   source/  the folder SpaceCadetPinball/ of k4zmu2a/SpaceCadetPinball at cb9b7b8, with web.patch applied
#   data/    PINBALL.DAT and SOUND*.WAV of the original game
# Needs Emscripten 4.0.18: em++ has to be on the path.
set -euo pipefail

sdl="-sUSE_SDL=2 -sUSE_SDL_MIXER=2 -sSDL2_MIXER_FORMATS=[]"
export sdl
mkdir -p objects out

em++ $sdl -c source/web.cpp -std=c++11 -O2 -DNDEBUG -w -o objects/web.o # also prepares the libraries
ls source/*.cpp | grep -v imgui_sdl.cpp |
  xargs -P 8 -I{} sh -c 'em++ $sdl -c {} -std=c++11 -O2 -DNDEBUG -w -o objects/$(basename {} .cpp).o'
em++ $sdl -O3 objects/*.o -o out/pinball.js --preload-file data@/ \
  -sMODULARIZE -sEXPORT_ES6 -sEXPORT_NAME=createPinball -sENVIRONMENT=web \
  -sINITIAL_MEMORY=64MB -sEXPORTED_RUNTIME_METHODS=specialHTMLTargets
