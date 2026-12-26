// Node only: every font as a data URL, so the SVG has everything inside. In a web page use `fontURLs`.
import { readFileSync, readdirSync } from 'node:fs'

const folder = new URL('../fonts/', import.meta.url)
export const fonts = Object.fromEntries(
  readdirSync(folder)
    .filter(f => f.endsWith('.ttf'))
    .map(f => [f.replace('.ttf', ''), 'data:font/ttf;base64,' + readFileSync(new URL(f, folder)).toString('base64')])
)
