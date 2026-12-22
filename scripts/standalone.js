import { readFileSync, writeFileSync, appendFileSync, readdirSync } from 'node:fs'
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
// per-string limit. Only materialize the selected data URL in game code.
const target = 'dist/Apartment 4B.html'
writeFileSync(target, html)
const paintings = readdirSync('dist').filter((file) => file.endsWith('.png') && file !== 'porter.png')
const portraits = readdirSync('dist/portraits').filter((file) => /^[a-z]+\.webp$/.test(file))
for (const file of [...paintings, ...portraits.map((name) => 'portraits/' + name)]) {
  appendFileSync(
    target,
    '<script type="application/octet-stream" id="/' + file + '">' + data(file) + '</script>\n',
  )
}
appendFileSync(
  target,
  '<script>window.roomArt=file=>document.getElementById(file).textContent</script><script type="module">' +
    js +
    '</script></body></html>',
)
