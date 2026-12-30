// One-time helper: pulls the five woff2 fonts embedded in design/index.html
// into public/fonts so the app hosts them itself (design.md section 4).
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const html = await readFile(join(root, 'design', 'index.html'), 'utf8')
const re = /@font-face\{font-family:'([^']+)';font-weight:(\d+);[^}]*src:url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\)\s*format\('woff2'\)\}/g

const outDir = join(root, 'public', 'fonts')
await mkdir(outDir, { recursive: true })

let count = 0
for (const match of html.matchAll(re)) {
  const [, family, weight, b64] = match
  const buf = Buffer.from(b64, 'base64')
  if (buf.subarray(0, 4).toString('latin1') !== 'wOF2') {
    throw new Error(`Not a woff2 file: ${family} ${weight}`)
  }
  const name = `${family.toLowerCase()}-${weight}.woff2`
  await writeFile(join(outDir, name), buf)
  console.log(`${name}  ${(buf.length / 1024).toFixed(1)} KB`)
  count++
}
if (count !== 5) throw new Error(`Expected 5 fonts, found ${count}`)
console.log('Done.')
