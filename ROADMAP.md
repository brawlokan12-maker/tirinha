# Roadmap

What we know is weak, and where help makes the biggest difference. Nothing here has a date. If you want to take one, open an issue first so that
two people do not draw the same thing.

## Good for a first contribution

- **A new pose, expression, hat or object.** Most of them are one entry in one file. See [CONTRIBUTING.md](CONTRIBUTING.md).
- **An example story** in your language, in `examples/stories`.
- **A better translation** of the README, or a new one.

## Drawing

- **More places with depth and light.** The kitchen, living room, bedroom, café, park, forest, rooftop, city, beach and mountain have it. The
  office, school, castle and the others still use the first, flatter drawing.
- **More styles with the new inking.** Profiles, jointed hands and light by the hour exist in `classic` and `manga`. The other ten styles keep the
  simpler construction.
- **Profiles for animals**, and for people with glasses or a beard.
- **More foreshortening.** Only `straightPunch` comes toward the reader.
- **Noir** loses detail in dark clothes.

## Direction

- **Shot and reverse shot**: control of who is seen from which side, and where they look, across a cut.
- **A steady sun.** The sun and the moon follow the frame, so they can jump between two panels.
- **Sound effects** can still cover part of a body.

## Library

- **Anchor points** in `portrait`: where the feet, hands and head are, to place a character on a background without guessing.
- **Styles and poses for one call.** `defineStyle` and `definePose` are shared by the whole process.
- **Smaller SVG files.** A page has about 0.5 to 2 MB, or a third of that when the server compresses it.
- **Checks in Safari and Firefox.** Most of the visual work so far was looked at in Chrome.
