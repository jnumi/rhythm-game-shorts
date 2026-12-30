# When something goes wrong

| What you see | What to do |
|---|---|
| `Chrome was not found` | install Chrome, or set `CHROME_PATH` |
| `ffmpeg was not found` | install it (Windows: `winget install Gyan.FFmpeg`, Mac: `brew install ffmpeg`, Linux: `sudo apt install ffmpeg`), open a new window and restart Claude, then run `node scripts/setup.mjs`. Still missing: set `FFMPEG_PATH` to its full path |
| `Cannot find package 'esbuild'` | run `node scripts/setup.mjs` in this folder |
| npm says permission denied | the folder is read-only. Copy the skill somewhere else and run it there |
| Black or broken picture | set `SOFTWARE=1` and try again |
| Very slow | close other apps, use `"length": "short"` while testing. Without a graphics card, minutes are normal |
| Computer runs out of memory | set `"workers": 1` in the settings |
| Render stopped halfway | run the same command again. It continues |
| `tight:` during the sound step | that line is too long for its spot. Shorten it in `voice.lines` |
| `LOOK` in the checks | read the line. Loop and frozen warnings are worth looking at in `whole-video.jpg` |
| `picture code error` | a mistake in a game file. The message names it. Preview after every change |

If none of this helps, copy the whole error message to Claude.
