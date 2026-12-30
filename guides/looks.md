# Characters, outfits and rooms

The games ship with plain shapes so each person can make them their own. Ask what vibe they want, then change one thing at a time and preview.

## Quick changes in the settings file

- `theme` picks a color set. `colors` overrides parts of it: `back`, `floor`, `stripe` (the backdrop pattern), `body`, `ink`, `lanes` (a list), `accent`, `wipe`.
- `sign` puts text on the back wall. `signAt` is `[left-right, up-down, depth]`, and `signWidth` its size.

## Bigger changes

- **Outfit:** in the game file, swap which parts use `accent` and `body`, or add blocks and discs on top (cuffs, a hat, stripes). Attach them to the same `group` as the body part so they move together.
- **Prints and logos of their own:** draw on a small canvas and use it as a texture. `sign()` in `src/stage.js` shows how.
- **Room:** add objects in the game's `build`. Keep them behind z = -2, out of the lanes, and quieter in color than the character.
- **Softer bodies:** add more `s.jiggle` to parts further from the hit, with a smaller amount.

## Keep it readable

- The move has to be the brightest, clearest thing in the lower half.
- Lane colors should stand out from the background and from each other.
- Preview the hit frame, not just a resting one.

## Keep it original

Make up the character. Don't recreate one from a game, show or brand, a real person, or another creator's video, even with the colors changed. If someone asks for that, offer an original with the same mood.
