#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const PUBLIC = path.join(__dirname, '..', 'public');
const index = fs.readFileSync(path.join(PUBLIC, 'index.html'), 'utf8');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(PUBLIC, 'releases.js'), 'utf8'), box);
const top = Math.max(1, ...Object.keys(box.window.ARCADE_RELEASES || {}).map(Number));

function page(prefix, defaults) {
  const d = JSON.stringify(Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, String(v)]))).replace(/"/g, "'");
  const out = index
    .replace(/(src|href)="([a-z0-9-]+\.(js|css|svg|png))"/g, `$1="${prefix}$2"`)
    .replace('<script src="' + prefix + 'apps.js"></script>', `<script>window.ARCADE_DEFAULTS=${d}</script>\n<script src="${prefix}apps.js"></script>`);
  if (out === index) throw new Error('index.html did not match the expected script tags');
  return out;
}
function write(rel, html) {
  const file = path.join(PUBLIC, rel, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const latestFile = path.join(PUBLIC, 'latest', 'index.html');
const current = fs.existsSync(latestFile) ? Number((fs.readFileSync(latestFile, 'utf8').match(/ARCADE_DEFAULTS=\{'v':'(\d+)'\}/) || [])[1]) || 1 : 1;
const arg = process.argv[2];
const latest = arg ? Number(String(arg).replace(/^v/i, '').split('.')[0]) : current;
if (!Number.isInteger(latest) || latest < 1) throw new Error(`Not a release number: ${arg}`);

for (let n = 1; n <= Math.max(top, latest); n += 1) write(`r/${n}`, page('../../', { v: n }));
write('latest', page('../', { v: latest }));
write('play', page('../', { office: 1, checkout: 1, panel: 1 }));
console.log(`latest is v${latest}; release pages r/1 to r/${Math.max(top, latest)}`);
