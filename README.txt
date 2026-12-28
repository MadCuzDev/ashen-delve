ASHEN DELVE - browser version

TO PLAY
Unzip the whole folder, then open index.html in Chrome, Edge, Firefox or Safari.
Keep the lib and fonts folders next to it. No internet connection is needed.

TO PUT IT ON A WEBSITE
Upload index.html, lib and fonts together. The source folder is not needed there.

YOUR SAVE
Progress is stored in the browser you play in. This copy starts a new character;
it does not share a save with the online version.

WHAT IS INSIDE
index.html   the complete game
lib          three.js r128, the 3D library (MIT licence)
fonts        Alegreya and Alegreya Sans (SIL Open Font License)
source       optional, for changing the graphics code:
  before-gfx2.html   the game before the graphics upgrade
  gfx                the graphics upgrade in separate files
  build.py           joins them: run "python3 build.py" inside source to
                     create game.html (that version loads three.js and the
                     fonts from the internet)
All models, textures and effects are made by the code, so there are no
separate image, model or sound files.
