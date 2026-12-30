# Set up on your own computer

Claude Code can run these for the person. They click allow, and type their computer password if the system asks. Claude never types the password.

## If Node is missing

- **Windows:** `winget install OpenJS.NodeJS.LTS`
- **Mac:** `brew install node`, or the LTS installer from https://nodejs.org (no Homebrew needed)
- **Linux:** the LTS from https://nodejs.org, since built-in versions are often too old

Close and reopen the Claude app afterwards so it can find Node.

## Then

```
node scripts/setup.mjs
```

It adds the four small npm add-ons, and ffmpeg if there is none. Chrome or Edge has to be installed the normal way: Windows already has Edge, Macs may need Chrome.

If a program is somewhere unusual, point to it:

- `CHROME_PATH` = the full path to Chrome
- `FFMPEG_PATH` = the full path to ffmpeg

## Test

```
node scripts/make.mjs projects/test-5-seconds.json
```

A video called `out/test-5-seconds.mp4` with three bouncing blocks means everything works.

## Computer needs

- Windows 10 or newer, macOS 13 or newer, or Linux
- 8 GB of memory works, 16 GB is more comfortable
- About 1 GB free, or about 10 GB more for the Chatterbox voice
- A graphics card is not required. If the picture is black or crashes, set `SOFTWARE=1` to draw without it
