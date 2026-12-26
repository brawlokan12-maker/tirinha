# Security

## Tell us in private

Please do not open a public issue. Go to the **Security** tab of this repository and choose **Report a vulnerability**. Only the
maintainers can read it. You can write in any language.

Say what an attacker can do, and add the smallest story or code that shows it. We try to answer in one week, and we name you in the
changelog if you want.

## Versions

Only the newest version gets fixes.

## What tirinha promises

- A story can come from a stranger or from a language model. Every text in it is escaped, and colors and names are checked, so the SVG never
  carries their HTML or scripts.
- The library makes no network requests. The only exception is `<tirinha-comic>`, which loads the `src` and the fonts that the page asks for.
- There are no dependencies.

A break of one of these is a security problem, and we want to know.

## What stays with you

- The `fonts` option goes into the SVG as it is. Do not fill it with text from strangers.
- A very long story takes time and memory. On a server, limit the size of the JSON and the number of panels that you accept.
- `defineStyle` and `definePose` change the whole process. On a server with many users, put the style and the pose inside the story.
