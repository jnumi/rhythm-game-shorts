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

1. Get a paid Claude plan and the Claude desktop app, and open Claude Code in it.
2. Unzip into your skills folder so that `SKILL.md` sits directly inside:
   - Windows: `C:\Users\YOU\.claude\skills\rhythm-game-shorts\`
   - Mac or Linux: `~/.claude/skills/rhythm-game-shorts/`
3. Start a new session and say: **"Use the rhythm game skill. Check what's missing on my computer, set it up, then run the 5-second test."**
4. Click allow for the items on the list in `guides/safety.md`.

## What it installs

Node.js, ffmpeg and Chrome if you don't have them, plus four small add-ons inside the skill's own folder. The full list with official links is in [`guides/safety.md`](guides/safety.md).

## Good to know

- Songs are left out of the video by default. You add the song in the app, and Claude tells you the start time.
- Without a graphics card, a 25-second video can take several minutes to draw.
- Tested on Linux. Windows and Mac are supported in the code but have had less testing, so run the 5-second test first.

## License

MIT. Use it, change it, share it. It uses [three.js](https://threejs.org) (MIT), [esbuild](https://esbuild.github.io) (MIT), [puppeteer-core](https://pptr.dev) (Apache 2.0), the [Fredoka](https://fonts.google.com/specimen/Fredoka) font (OFL) and [ffmpeg](https://ffmpeg.org).
