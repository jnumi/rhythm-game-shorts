"""Speaks every missing line with Chatterbox (free, open source). Called by scripts/voice.mjs.
Setup steps are in guides/voice.md. Usage: python chatterbox_lines.py job.json"""
import json
import os
import sys

os.environ.setdefault("TQDM_DISABLE", "1")

import soundfile as sf
import torch
from chatterbox.tts import ChatterboxTTS

job = json.load(open(sys.argv[1], encoding="utf-8"))
device = "cuda" if torch.cuda.is_available() else "cpu"
model = ChatterboxTTS.from_local(__import__("pathlib").Path(job["model"]), device) if job.get("model") else ChatterboxTTS.from_pretrained(device=device)
like = {"audio_prompt_path": job["like"]} if job.get("like") else {}  # a short clip of a voice you have permission to use
for i, line in enumerate(job["lines"]):
    best = None
    for take in range(2):  # two takes, keep the one with a sensible length (very long takes are usually glitches)
        torch.manual_seed(100 + i * 10 + take)
        # One or two words with too much energy come out garbled, so short lines are kept a bit calmer.
        short = len(line["text"].split()) <= 2
        audio = model.generate(line["text"], exaggeration=job["energy"] * (0.7 if short else 1), cfg_weight=0.5 if short else 0.35, temperature=0.7, **like).squeeze().numpy()
        guess = 0.35 + 0.075 * len(line["text"])
        miss = abs(len(audio) / model.sr - guess)
        if best is None or miss < best[0]:
            best = (miss, audio)
    sf.write(line["out"], best[1], model.sr)
    print(f'  said "{line["text"]}"', flush=True)
