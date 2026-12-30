---
name: rhythm-game-shorts
description: Makes vertical 3D rhythm game videos you play with a body part (fingers, toes, glutes, hands, eyebrows, eyes, abs, or a new body part) for Reels, TikTok and Shorts. Notes fall in lanes and land on the real beat of the user's song, a simple 3D character does the move, with hit effects, loud sounds, voice callouts, levels, a big winning finish and a clean loop. Use this whenever someone asks for a rhythm game video, a body part challenge (squeeze, blink, tap, finger pinch), a video that follows the beat of a song, or wants to set up, change, or add a game to this skill, even if they don't name it.
---

# Rhythm game shorts

Turn a song and an idea into a finished 1080x1920, 30 fps video. Everything is drawn with code (three.js in hidden Chrome) and joined with ffmpeg. No AI video generator and no paid service.

The people using this are often beginners. Do the technical steps for them, explain in plain words, and only ask about things that are really their choice.

## 1. Set up (first time on each computer)

Copy this skill folder somewhere writable if it is read-only (the skills folder often is), then from the copy run:

```
node scripts/setup.mjs --check    # looks, changes nothing
node scripts/setup.mjs            # adds the four drawing add-ons
```

It downloads only the four npm add-ons listed in `guides/safety.md`. It never downloads ffmpeg: if that is missing, show the user the command it prints and let them decide. If something else seems needed, tell the user what it is and why, and ask first: people install this skill because that list is short and checkable.

If Node itself is missing, or a line stays MISSING, read `guides/setup-pc.md` (own computer) or `guides/setup-cloud.md` (Claude chat).

Then prove it works with a tiny video before promising anything:

```
node scripts/make.mjs projects/test-5-seconds.json
```

## 2. Get what you need from the user

- **Which game.** Ready made: `glutes`, `fingers`, `feet`, `hands`, `eyebrows`, `eyes`, `abs`. Anything else: `guides/new-game.md`.
- **The song.** An audio file, or a screen recording of it playing. No song yet? Use the built-in demo beat (`"file": "demo"`) so they can see something now.
- **Anything special**: title, colors, sign, difficulty, character. Defaults are fine for all of it.

## 3. Write one settings file

Copy the closest `projects/demo-*.json` to a new name. Paths inside it are relative to that file. Only `game` is required.

```json
{
  "game": "fingers",
  "title": ["finger mode", "stay on the beat"],
  "subtitle": "hard mode",
  "theme": "mint",
  "difficulty": "normal",
  "length": "full",
  "song": { "file": "my-song.m4a", "include": false },
  "voice": { "engine": "computer" },
  "sign": ["any text", "on the wall"],
  "win": ["nailed it!", "one more?"]
}
```

| Setting | Choices |
|---|---|
| `difficulty` | `easy`, `normal`, `hard` |
| `length` | `short` (about 16 s), `full` (about 25 s) |
| `theme` | `plain`, `mint`, `sunset`, `sky`, `night`, or add one in `src/themes.js`. `colors` overrides single values |
| `song.include` | `true` puts the song in the file. Default is off, see "Songs" below |
| `song.bpm`, `song.drop` | fix the tempo or the drop (seconds) if the reader guessed wrong |
| `intro` | seconds of song before the drop. `0` to 4 beats works best |
| `voice.engine` | `none`, `computer`, `files` (their own recordings), `chatterbox`. See `guides/voice.md` |
| `volume` | `{ "hits": 1, "voice": 1, "song": 0.55 }` |
| `levelNames`, `words`, `voice.lines` | change what is written or said |
| `win` | the two lines shown at the end. Default is `nailed it!` and `one more?` |
| `notesAhead` | how many beats of notes are on screen. Default 3.8. Higher = more time to react, lower = faster and more spread out |
| `camera`, `signAt`, `signWidth` | fine tuning |

## 4. Read the song, then preview

```
node scripts/song.mjs my-song.m4a          # tempo, drop, and a picture of the rhythm
node scripts/preview.mjs projects/my-video.json
```

Look at `out/<name>/preview.jpg` yourself, fix what looks wrong, then **show it to the user before rendering**. The render is the slow part, so this is where changes are cheap. If the song reader says it is not sure, read `guides/song-sync.md`.

## 5. Make it

```
node scripts/make.mjs projects/my-video.json
```

This plans, records the voice, mixes, renders and checks. The video is `out/<name>.mp4`. It can be stopped and started again: finished pieces are kept, and changing only the voice, volume or song does not redraw the picture.

Rendering can take many minutes without a graphics card. Run it in a way that survives your tool's time limit (in the background, checking on it), and tell the user roughly how long.

To run one step again: `plan`, `voice`, `sound`, `render`, `check` are separate scripts with the same argument.

## 6. Check before you hand it over

`check` prints OK or LOOK for size, length, black or frozen frames, loudness, hits on their notes, and the loop. Then open `out/<name>/whole-video.jpg` and look for: words cut off at the edges, the character hidden behind the lanes, the move not reaching contact on the note.

You can't hear audio. Say so, and ask them to watch it once with sound.

Give the user the file plus the time to start the song at if it was left out (the plan step prints it).

## What makes these work

- **The beat is everything.** Contact happens exactly on the note, the wind-up happens before it, the jiggle after it. `s.press`, `s.windup` and `s.jiggle` already do this, so pose from them and don't invent separate timing.
- **Keep targets plain and readable.** Notes travel straight to the target and the lane connects to it. Effects go around the target, not on top of the letter.
- **Start easy, then get mean.** The first level teaches the move. The fast one is where people laugh.
- **Leave the bottom fifth calm.** Apps cover it with the caption and buttons.
- **End on a high.** The last level is a fast run into one big hit, then the character celebrates on the beat and the video loops. Don't end on a long hold or a losing screen unless the user asks for one.

## Songs, characters and other people's work

- Leave the song out of the file by default and tell the user when to start it in the app. Apps license music when it is added there; a song baked into a file can get a video muted. Only include music they made or have the rights to, or the demo beat.
- Make original characters. Don't build a character, logo, mascot or real person someone else owns. Borrow the idea (pinch to the beat), not the look of another creator's video.
- Characters are clearly adults and goofy, not sexual.

## Where things are

| Path | Read it when |
|---|---|
| `guides/setup-cloud.md`, `guides/setup-pc.md` | setting up |
| `guides/safety.md` | someone asks what gets installed or if it is safe |
| `guides/song-sync.md` | notes feel early, late or random |
| `guides/voice.md` | adding or changing the voice |
| `guides/new-game.md` | a body part or move that isn't here yet |
| `guides/looks.md` | outfits, characters, rooms, colors |
| `guides/fix-it.md` | something failed |
| `src/games/` | one short file per game |
| `src/overlay.js` | lanes, notes, effects, words |
| `examples/` | pictures of every game |
