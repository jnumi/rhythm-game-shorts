# Matching the song

## How it works

`song.mjs` listens for moments where the sound suddenly gets stronger. It tries every tempo from 84 to 176 beats per minute and keeps the one that lines up best, finds the drop, then measures how hard the song hits on every sixteenth note. `pattern.mjs` puts notes on the strongest ones. That is why notes can land between beats: songs do that too.

The rhythm picture it prints has 16 marks per bar. Darker marks (`#%@`) are harder hits.

## If it feels off

| Problem | Fix |
|---|---|
| Notes drift more and more | wrong tempo. Set `"bpm"` in `song` |
| Everything is early or late by the same amount | wrong drop. Set `"drop"` to the exact second of the first big hit |
| Notes land between the beats people nod to | the drop is off by half a beat. Move `drop` by `30 / bpm` seconds |
| Tempo is double or half | set `"bpm"` to half or double |
| Perfect in the file, off in the app | the song was started at the wrong spot. Nudge it in the app |

The reader is a good guess, not a promise. Songs with a changing tempo, or no drums, need a human ear.

## Starting at a certain part

The video starts `intro` seconds before the drop. To start on a different part of the song, set `drop` to the hit where the game should begin.

## Telling people when to start the song

The plan step prints where the video starts **in the recording you were given**. If that was a screen recording that began in the middle of the song, the time in the real song is different. Say which one you mean.
