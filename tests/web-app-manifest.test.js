const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const head = html.slice(0, html.indexOf('</head>'))
const href = head.match(/<link\s+rel="manifest"\s+href="([^"]+)"/)?.[1]
assert.equal(href, 'manifest.webmanifest')

const manifest = JSON.parse(fs.readFileSync(path.join(root, href), 'utf8'))
assert.match(manifest.name, /\bDWD\b.*Dashboard/)
assert.equal(manifest.short_name, 'Wetter')
assert.equal(manifest.display, 'standalone')
const base = new URL('https://dwd-dashboard.pages.dev/')
assert.equal(new URL(manifest.start_url, base).href, base.href)

for (const name of ['mobile-web-app-capable', 'apple-mobile-web-app-capable']) {
  assert.match(head, new RegExp(`<meta\\s+name="${name}"\\s+content="yes"`))
}
assert.match(head, /<meta\s+name="apple-mobile-web-app-title"\s+content="Wetter"/)
assert.match(head, /<meta\s+name="apple-mobile-web-app-status-bar-style"\s+content="black-translucent"/)

for (const size of ['192x192', '512x512']) {
  assert.ok(manifest.icons.some(icon => icon.sizes === size), `Missing ${size} icon`)
}
for (const icon of manifest.icons) {
  assert.equal(icon.type, 'image/png')
  const png = fs.readFileSync(path.join(root, icon.src))
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a', icon.src)
  assert.equal(icon.sizes, `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.src)
}

console.log('Web app manifest and mobile metadata checks passed')
