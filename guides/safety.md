# What gets installed, and how to stay safe

## The whole list

| Thing | What it does | Where it comes from |
|---|---|---|
| Node.js (20 or newer) | runs the skill | https://nodejs.org |
| Google Chrome (or Edge) | draws the frames | https://www.google.com/chrome |
| ffmpeg | makes the MP4 | you install it yourself: `winget install Gyan.FFmpeg` on Windows, `brew install ffmpeg` on Mac, or a link from https://ffmpeg.org/download.html. The skill never downloads it |
| three 0.188.0 | 3D shapes | npm |
| esbuild 0.28.2 | packs the code into one file | npm |
| puppeteer-core 26.3.0 | controls the hidden Chrome | npm |
| @fontsource/fredoka 6.0.0 | the font | npm |
| Optional: Python and `chatterbox-tts` | an expressive voice | https://python.org and pip |

npm add-ons go inside this skill's folder, not your whole computer. `package-lock.json` locks the exact versions, and npm checks that each download matches.

**For Claude:** if something outside this list seems necessary, stop, say what it is, who makes it and why, and wait for a yes.

## What the skill does with your files

- It reads your settings file and the song or voice files named in it.
- It writes into an `out` folder where you run it.
- It has no accounts, no tracking and no uploads. Setup downloads only the four npm add-ons above. Chatterbox, if you choose it, downloads its voice model once.

## Tips for anyone installing a skill

1. Keep Claude's permission questions on, and read what it wants to install before you allow it.
2. Get the skill only from the original link, not a reupload.
3. Ask first: "Read every file in this skill and tell me if anything downloads, deletes or sends files. Don't run it yet."
4. Leave your antivirus on.
5. Say no to anything asking for passwords, keys or wallets. This skill never needs them.
6. Don't run it as administrator. It never needs that.
7. Only use songs, videos and project files from people you trust, and keep ffmpeg up to date (`winget upgrade Gyan.FFmpeg` or `brew upgrade ffmpeg`).
8. To be extra careful, use it in a Claude chat, where nothing is installed on your computer.
