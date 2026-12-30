# Voice

Set it with `"voice": { "engine": ... }`. Easiest first:

| Engine | What you get | Needs |
|---|---|---|
| `none` | words on screen only | nothing |
| `files` | the person's own voice, usually the funniest | a phone recording of each line |
| `computer` | the voice built into the computer | nothing on Windows and Mac. Linux needs `espeak-ng` |
| `chatterbox` | expressive, sounds like a person | Python and a multi-gigabyte download |

## Their own voice

Set `"engine": "files", "folder": "my-voice"` and run `node scripts/voice.mjs <project>`. It prints every line that is still needed with the exact file name. Any of wav, m4a, mp3, aac or ogg works. Silence is trimmed and volume evened out.

## Chatterbox

It is free and open source, and it runs on their own machine.

```
python -m venv chatterbox-env
# Windows: chatterbox-env\Scripts\pip install chatterbox-tts soundfile
# Mac/Linux: chatterbox-env/bin/pip install chatterbox-tts soundfile
```

Then set `"engine": "chatterbox"` in the project file, and set the `CHATTERBOX_PYTHON` environment variable to the full path of the Python inside `chatterbox-env` (Windows: `chatterbox-env\Scripts\python.exe`, Mac or Linux: `chatterbox-env/bin/python`). The path is not read from project files, so a file from a stranger cannot start another program. If installing fails, try Python 3.11, since voice tools often lag behind new versions.

- `energy`: 0.5 is calm, 1.1 is hyped, above 1.4 gets strange
- `like`: a short clean clip of a voice to sound like. Only use your own voice, or one you have permission for
- Listen to every line. If one sounds wrong, delete it from `out/<name>/voice/` and `out/.voice-cache/`, reword it in `voice.lines`, and run again

Lines are saved and reused, so the second video is faster.

## Changing what is said

```json
"voice": { "engine": "computer", "lines": { "title": "Finger mode!", "mercy": "Good luck!", "win": "Too easy!" } }
```

Names: `title`, `faster`, `hold`, `mercy`, `go`, `last`, `win`, `again`. An empty text turns a line off. The title line has to fit in the intro, so keep it short. The sound step prints `tight:` when a line is too long for its spot.
