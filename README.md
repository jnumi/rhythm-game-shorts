# Rhythm Game Shorts

A free Claude skill that turns a song into a 3D rhythm game you play with a body part, right on the beat. Vertical, 1080x1920, ready for Reels, TikTok and Shorts.

![All seven games](examples/all-games.jpg)

## Games

| Game | The move |
|---|---|
| Glutes | squeeze left, right, both |
| Fingers | pinch your thumb to each finger |
| Feet | tap your toes |
| Hands | slap the table |
| Eyebrows | raise one or both |
| Eyes | wink or blink |
| Abs | crunch left, right, both |

Every video builds up to a fast final run, one big last hit and a celebration, then loops.

The characters are plain shapes on purpose. Tell Claude what character, outfit, colors and room you want.

## Use it in a Claude chat (nothing to install)

1. Download `rhythm-game-shorts.zip` from **Releases**.
2. In Claude, turn on code execution in Settings > Capabilities.
3. Go to Customize > Skills, press +, and upload the ZIP.
4. In a new chat, say: **"Use the rhythm game skill. Run the 5-second test."**
5. Send a song and say which game you want.

Some accounts can't download the drawing add-ons in the cloud. If the test says so, see `guides/setup-cloud.md`.

## Use it on your own computer

### Install these first

**Node.js** (runs the skill): get the LTS version from https://nodejs.org. Check it with `node --version`. You want v20 or higher.

**ffmpeg** (makes the final video):

- Windows: open Command Prompt and run `winget install Gyan.FFmpeg`
- Mac: if you have Homebrew, open Terminal and run `brew install ffmpeg`
- Linux: run `sudo apt install ffmpeg`

Close the window, open a new one, and check it with `ffmpeg -version`. If you see a version number, you're good. You can also get it by hand from the links at https://ffmpeg.org/download.html. Don't download it from random sites or ads.

**Chrome** (draws the pictures): get it from https://www.google.com/chrome if you don't have Chrome or Edge. Windows already comes with Edge.

### Then set it up

1. Get a paid Claude plan and the Claude desktop app, and open Claude Code in it.
2. Unzip into your skills folder so that `SKILL.md` sits directly inside:
   - Windows: `C:\Users\YOU\.claude\skills\rhythm-game-shorts\`
   - Mac or Linux: `~/.claude/skills/rhythm-game-shorts/`
3. Start a new session and say: **"Use the rhythm game skill. Check what's missing on my computer, set it up, then run the 5-second test."**
4. Click allow for the items on the list in `guides/safety.md`.

## What Claude sets up for you

Four small add-ons that go inside the skill's own folder. Nothing else gets downloaded unless you ask for the optional Chatterbox voice. The full list with official links is in [`guides/safety.md`](guides/safety.md).

## Good to know

- Songs are left out of the video by default. You add the song in the app, and Claude tells you the start time.
- Without a graphics card, a 25-second video can take several minutes to draw.
- Tested on Linux. Windows and Mac are supported in the code but have had less testing, so run the 5-second test first.

## License

MIT. Use it, change it, share it. It uses [three.js](https://threejs.org) (MIT), [esbuild](https://esbuild.github.io) (MIT), [puppeteer-core](https://pptr.dev) (Apache 2.0), the [Fredoka](https://fonts.google.com/specimen/Fredoka) font (OFL) and [ffmpeg](https://ffmpeg.org).
