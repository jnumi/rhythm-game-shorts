# Add a new game

A game is one short file. Copy `src/games/_blank.js`, rename it, and add it to `src/games/index.js`. Lanes, notes, effects, words, sounds, voice, looping and checks then work by themselves.

## Decide first

1. **The move.** One clear motion per lane that ends in a contact or a squeeze. If a person can do it while holding their phone, even better.
2. **Lanes.** 1 to 4. Left and right games use 2 with `chords: true`, so both can hit together.
3. **Layout.** `pads` when you look down at your own hands or feet. It needs exactly 2 lanes, plus `pads` (where the targets sit, in pixels). `columns` when it faces the camera (faces, one hand, torso). Set `targetY` so the lanes end above the character. Optional extras for `columns`: `laneWidth` and `laneGap`.
4. **How it celebrates.** After the last hit the move keeps going on the beat by itself, bigger than before. Add a hop, a wave or a spin with `s.win`.

## What your pose function gets

| Value | Meaning |
|---|---|
| `s.press[i]` | 0 to 1. Exactly 1 on the note, stays 1 during a hold. **Drive the move with this** |
| `s.windup[i]` | rises before the note and is gone when it lands. Lift, inhale, pull back |
| `s.hit[i]` | 1 on the note, fades fast |
| `s.jiggle[i]` | about -1 to 1, a wobble after each hit and release, up to 2 in the celebration |
| `s.strain` | 0 to 1 shaking while a long note is held |
| `s.win`, `s.winAge` | 0 to 1 when the last hit is done, and seconds since |
| `s.idle`, `s.beat` | gentle sway, and the beat number |
| `s.mood` | 0 in the first level to 1 in the last |

Work out the pose only from these. Don't use `Math.random()`, dates, or anything remembered from the frame before: frames are drawn in several pieces at once, and remembered values would jump and break the loop.

## Shapes

`stage.shapes` has `ball`, `pill`, `block`, `disc`, `bone` (a pill between two moving points) and `group`. For fingers, or anything with joints, `curl()` in `src/chain.js` returns every joint when you give it the start and where the tip must be.

## Check it

```
node scripts/preview.mjs projects/my-video.json
```

Then zoom in on the exact note: take a time from `out/<name>/chart.json`, add `intro`, multiply by 30, and preview that frame number. Things that should touch must touch there.

## Ideas

Shoulders (shrug), tongue (left, right, out), knees (knock together), neck (tilt), wrists (flick), ears (wiggle), nose (scrunch), jaw (open, shut).
