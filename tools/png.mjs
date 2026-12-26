// SVG files to PNG with the installed Chrome. Only for our own checks: the library does not need it.
import { execFileSync } from 'node:child_process'
import { writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const CHROME =
  process.env.CHROME ??
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  ].find(existsSync)

export function png(svg, out, w, h, scale = 1) {
  if (!CHROME) throw new Error('Chrome was not found. Put its path in the CHROME variable.')
  const dir = mkdtempSync(join(tmpdir(), 'tirinha-')),
    page = join(dir, 'p.html')
  writeFileSync(page, `<!doctype html><meta charset=utf8><style>body{margin:0;background:#fff}svg{display:block}</style>${svg}`)
  const shoot = () =>
    execFileSync(
      CHROME,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--user-data-dir=' + join(dir, 'u'),
        `--force-device-scale-factor=${scale}`,
        `--window-size=${Math.ceil(w)},${Math.ceil(h)}`,
        '--virtual-time-budget=1500',
        '--screenshot=' + resolve(out),
        pathToFileURL(page).href
      ],
      { stdio: 'ignore', timeout: 30000 }
    )
  // Chrome sometimes dies when many start together.
  try {
    for (let i = 0; ; i++)
      try {
        return shoot()
      } catch (e) {
        if (i === 2) throw e
      }
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
  }
}
