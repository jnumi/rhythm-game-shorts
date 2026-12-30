# Set up in a Claude chat

Nothing is installed on the person's own computer. Everything runs in Claude's workspace.

1. The skills folder may be read-only. Copy the skill to the working folder first and run it from there.
2. Run `node scripts/setup.mjs`. ffmpeg, Node and Chrome are often already there. If ffmpeg is missing, try `sudo apt install ffmpeg`. If that is blocked, use the skill on a computer instead.
3. The add-ons come from npm. If npm is refused, the account's network setting blocks it. Tell the person: on a personal plan, look in Settings > Capabilities for network access. On a Team or Enterprise plan, an owner controls it. Don't try to get around the block.
4. If Chrome is missing, look for a Chromium that came with another tool (for example Playwright) and point `CHROME_PATH` at it.

## Long renders

There is usually no graphics card, and commands have a time limit. Start `render.mjs` in the background and check on it, or run it again when it is cut off. It continues from the last finished piece. Keep the session active until it is done, because background work can be stopped when a reply ends.

## Hand over the result

Send the MP4 to the person. Workspace files are temporary, so also send the settings file if they want to make more later.
