import { readFileSync, writeFileSync, appendFileSync, readdirSync, statSync } from 'node:fs'
import { extname } from 'node:path'

// Pack the production build for opening directly from the filesystem.
// Keep each painting, portrait and font in its own embedded resource.
const read = (file) => readFileSync('dist/' + file, 'utf8')
const data = (file) => {
  const type = { '.woff': 'font/woff', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp' }[extname(file)]
  return 'data:' + type + ';base64,' + readFileSync('dist/' + file).toString('base64')
}
let html = read('index.html')
const jsFile = html.match(/src="\/(assets\/[^"]+\.js)"/)[1]
const cssFile = html.match(/href="\/(assets\/[^"]+\.css)"/)[1]
const js = read(jsFile).replaceAll('</script', '<\\/script')
const style = read(cssFile).replace(/url\(\/([^)]*\.woff2?)\)/g, (_, font) => 'url(' + data(font) + ')')
html = html
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + style + '</style>')
  .replace('/porter.png', () => data('porter.png'))
  .replace(/<\/body>[\s\S]*$/, '')

// Keep the full-resolution PNGs out of the module and below the
// per-string limit. Older browsers can still read the data URLs directly.
const target = 'dist/Apartment 4B.html'
writeFileSync(target, html)
const paintings = readdirSync('dist').filter((file) => file.endsWith('.png') && file !== 'porter.png')
const portraits = readdirSync('dist/portraits').filter((file) => /^[a-z]+\.webp$/.test(file))

// Run these two functions in the offline page as each painting arrives.
// Keep the artwork in its original compressed format. A blob URL avoids
// retaining gigabytes of base64 text in the document during play.
function unpackArt(percent) {
  const image = document.currentScript.previousElementSibling
  if (Uint8Array.fromBase64 && URL.createObjectURL) {
    const uri = image.textContent
    const type = uri.slice(5, uri.indexOf(';'))
    const bytes = Uint8Array.fromBase64(uri.slice(uri.indexOf(',') + 1))
    image.textContent = URL.createObjectURL(new Blob([bytes], { type }))
  }
  showProgress(percent)
}

function showProgress(percent) {
  const arrival = document.getElementById('night-arrival')
  arrival.setAttribute('role', 'progressbar')
  arrival.setAttribute('aria-valuenow', percent)
  document.getElementById('arrival-gauge').removeAttribute('display')
  document.getElementById('arrival-rail').setAttribute('stroke-dashoffset', 100 - percent)
  document.getElementById('arrival-dial').setAttribute('transform', 'translate(' + 4 * percent + ' 0)')
  const floors = arrival.querySelectorAll('use[href="#arrival-pane"]')
  floors.forEach((floor, i) => {
    if ((floors.length - i) * 100 <= percent * floors.length) floor.setAttribute('stroke', '#ffdb91')
  })
}

const images = [...paintings, ...portraits.map((name) => 'portraits/' + name)]
const sizes = images.map((file) => statSync('dist/' + file).size)
const total = sizes.reduce((a, b) => a + b, 0)
let done = 0
appendFileSync(target, `<script>${showProgress}\n${unpackArt}\nshowProgress(0)</script>\n`)
for (const [i, file] of images.entries()) {
  done += sizes[i]
  appendFileSync(
    target,
    '<script type="application/octet-stream" id="/' + file + '">' + data(file) + '</script>\n' +
      '<script>unpackArt(' + Math.floor(100 * done / total) + ')</script>\n',
  )
}
appendFileSync(
  target,
  '<script>window.roomArt=file=>document.getElementById(file).textContent</script><script type="module">' +
    js +
    '</script></body></html>',
)
