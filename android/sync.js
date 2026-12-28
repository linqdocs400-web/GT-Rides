// Copies the web app into the Android wrapper, leaving out browser-only files.
const fs = require('fs'),
  path = require('path');
const from = path.join(__dirname, '../app'),
  to = path.join(__dirname, 'www');
const skip = new Set(['sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-512m.png']);

fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true, filter: (f) => !skip.has(path.basename(f)) });

const page = path.join(to, 'index.html');
fs.writeFileSync(
  page,
  fs.readFileSync(page, 'utf8').replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g, ''),
);
console.log('App copied to android/www');
