'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createArcade } = require('../server.js');

const V1 = path.join(__dirname, 'fixtures', 'v1');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

function serveDir(dir) {
  return http.createServer((req, res) => {
    const name = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
    const file = path.join(dir, name);
    if (!file.startsWith(dir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'text/plain' });
    res.end(fs.readFileSync(file));
  });
}
const listen = (server) => new Promise((r) => server.listen(0, () => r(server.address().port)));

const TAGLINE = 'Break realistic SaaS apps on purpose, publish releases on cue, count every write in server mode, and prove your automation before it touches a real customer.';
const APPS = ['crm', 'erp', 'hr', 'pm', 'chat', 'mail', 'ads', 'books', 'shop', 'help', 'bi', 'sec', 'cms', 'site', 'vault', 'learn', 'pay', 'dev', 'care', 'freight', 'prop', 'flow'];
const results = [];
async function check(name, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return;
  try { await fn(); results.push(['ok', name]); console.log(`ok   ${name}`); }
  catch (e) { results.push(['FAIL', name]); console.log(`FAIL ${name}\n     ${String(e.message).split('\n').slice(0, 6).join('\n     ')}`); }
}

(async () => {
  const arcade = createArcade();
  const newServer = http.createServer(arcade.handler);
  const NEW = `http://localhost:${await listen(newServer)}`;
  const oldServer = serveDir(V1);
  const OLD = `http://localhost:${await listen(oldServer)}`;
  const browser = await chromium.launch();

  async function page(ctx) {
    const p = await (ctx || browser).newPage({ viewport: { width: 1280, height: 800 } });
    await p.route(/fonts\.(googleapis|gstatic)\.com|demiguide\.com\//, (r) => r.abort());
    return p;
  }
  const html = (p) => p.evaluate(() => document.getElementById('root').innerHTML);
  async function open(p, url) { await p.goto(url); await p.waitForSelector('#root > *'); }

  const routes = ['/', ...APPS.map((a) => `/#/${a}`)];
  const appEnts = {};
  {
    const p = await page();
    await open(p, `${OLD}/`);
    Object.assign(appEnts, await p.evaluate(() => Object.fromEntries(window.ARCADE.apps.map((a) => [a.id, a.ents.map((e) => e.key)]))));
    await p.close();
  }
  for (const a of APPS) for (const e of appEnts[a]) routes.push(`/#/${a}/${e}`, `/#/${a}/${e}/2`, `/#/${a}/${e}/new`);

  await check(`default screens match the original on all ${routes.length} screens (except the new lobby text)`, async () => {
    const a = await page();
    const b = await page();
    const diffs = [];
    for (const r of routes) {
      await open(a, OLD + r);
      await open(b, NEW + r);
      const before = (await html(a)).replace(/data-demi=/g, 'data-testid=').replace(/Subline/g, 'Supporting text').replace(/(for="f-campaign">)Campaign</g, '$1Campaign name<').replace(/(for="f-format">)Format</g, '$1Ad format<').replace(/(<table id="tbl-creatives"><thead><tr><th[^>]*>[^<]*<\/th><th[^>]*>)Format</, '$1Ad format<').replace(/(<table id="tbl-creatives"><thead><tr>(?:<th[^>]*>[^<]*<\/th>)*?<th[^>]*>)Campaign</, '$1Campaign name<').replace(/<p>\d+ pretend apps full of fake data\. Play with anything, then hit reset to put it back\.<\/p>/, `<p class="lobby-sub" id="lobby-sub">Automation playground for agents</p><p>${TAGLINE}</p>`);
      if (before !== (await html(b)).replace(/<h1 class="lobby-title"><span class="vh">SaaS Arcade<\/span><svg[\s\S]*?<\/svg>(<img[^>]*>)?<wbr><svg[\s\S]*?<\/svg><\/h1>/, '<h1>SaaS Arcade</h1>').replace(/<section class="lobby-office"[\s\S]*?<\/section>/, '').replace(/<button class="btn-lock[^"]*"[^>]*>.*?<\/button>/g, '').replace('<div class="lobby-actions"><span data-demi="" data-demi-as="help"></span>', '').replace('</div></div><div class="grid"', '</div><div class="grid"').replace(/<span data-demi="edit-task" data-demos="edit-task" data-demi-as="help"><\/span>/, '')) diffs.push(r);
    }
    assert.deepEqual(diffs, []);
    await a.close(); await b.close();
  });

  await check('existing data-testid hooks are all present by default', async () => {
    const p = await page();
    await open(p, `${NEW}/`);
    const missing = [];
    for (const a of APPS) if (!(await p.$(`[data-testid="card-${a}"]`))) missing.push(`card-${a}`);
    if (!(await p.$('#btn-reset-all'))) missing.push('btn-reset-all');
    for (const a of APPS) {
      await open(p, `${NEW}/#/${a}/${appEnts[a][0]}`);
      for (const h of ['btn-back', 'btn-reset-app', 'nav-dashboard', ...appEnts[a].map((e) => `nav-${e}`), `btn-new-${appEnts[a][0]}`]) {
        if (!(await p.$(`[data-testid="${h}"]`))) missing.push(`${a}: ${h}`);
      }
    }
    assert.deepEqual(missing, []);
    await p.close();
  });

  await check('release 2 applies its five changes, by query or in the hash', async () => {
    for (const url of [`${NEW}/?v=2#/crm/deals`, `${NEW}/#/crm/deals?v=2`]) {
      const p = await page();
      await open(p, url);
      assert.equal((await p.textContent('[data-testid="btn-new-deals"]')).trim(), '+ Add deal');
      await p.click('[data-testid="nav-contacts"]');
      await p.waitForSelector('#tbl-contacts');
      const heads = await p.$$eval('#tbl-contacts th', (t) => t.map((x) => x.textContent.trim()));
      assert.deepEqual(heads.slice(0, 2), ['Name', 'Email']);
      await p.close();
    }
    const p = await page();
    await open(p, `${NEW}/?v=2#/pm`);
    assert.ok(await p.$('[data-testid="nav-todo"]'));
    assert.equal(!!(await p.$('[data-testid="nav-tasks"]')), false);
    await open(p, `${NEW}/?v=2#/help`);
    assert.equal(!!(await p.$('[data-testid="nav-articles"]')), false);
    assert.ok(await p.$('[data-testid="nav-tickets"]'));
    await open(p, `${NEW}/?v=2#/hr`);
    assert.match(await p.getAttribute('#app-hr', 'style'), /#5b21b6/);
    assert.equal(await p.getAttribute('html', 'data-arcade-release'), '2');
    await p.close();
  });

  await check('"Saved" shows, then leaves the page completely', async () => {
    const p = await page();
    await open(p, `${NEW}/#/crm/contacts/2`);
    await p.click('#btn-save');
    assert.equal(await p.textContent('#toast'), 'Saved');
    await p.waitForTimeout(2300);
    assert.equal(await p.textContent('#toast'), '');
    await p.close();
  });

  await check('toasts=0 turns messages off', async () => {
    const p = await page();
    await open(p, `${NEW}/?toasts=0#/crm/contacts/2`);
    await p.click('#btn-save');
    await p.waitForTimeout(100);
    assert.equal(await p.textContent('#toast'), '');
    await p.close();
  });

  await check('tenant=3 has its own data and storage; tenant=1 is the default', async () => {
    const p = await page();
    await open(p, `${NEW}/#/crm/contacts`);
    const one = await html(p);
    await open(p, `${NEW}/?tenant=1#/crm/contacts`);
    assert.equal(await html(p), one);
    await open(p, `${NEW}/?tenant=3#/crm/contacts`);
    const three = await html(p);
    assert.notEqual(three, one);
    assert.match(three, /12 contacts/);
    await open(p, `${NEW}/?tenant=3#/crm/contacts/2`);
    await p.fill('#f-name', 'Tenant Three Person');
    await p.click('#btn-save');
    await open(p, `${NEW}/?tenant=3#/crm/contacts`);
    assert.match(await html(p), /Tenant Three Person/);
    await open(p, `${NEW}/#/crm/contacts`);
    assert.doesNotMatch(await html(p), /Tenant Three Person/);
    await p.close();
  });

  await check('server=1 sends saves, deletes and resets to the server, and counts them', async () => {
    const p = await page();
    await open(p, `${NEW}/?server=1&tenant=7#/crm/contacts/new`);
    await p.fill('#f-name', 'Counted Person');
    await p.click('#btn-save');
    await open(p, `${NEW}/?server=1&tenant=7#/crm/contacts/3`);
    await p.click('#btn-save');
    await open(p, `${NEW}/?server=1&tenant=7#/crm/contacts/4`);
    await p.click('#btn-delete'); await p.click('#btn-delete');
    await p.click('#btn-reset-app');
    await p.waitForTimeout(300);
    const counts = await (await fetch(`${NEW}/api/counts?tenant=7`)).json();
    assert.equal(counts.total.create, 1);
    assert.equal(counts.total.update, 1);
    assert.equal(counts.total.delete, 1);
    assert.equal(counts.total.reset, 1);
    assert.equal(counts.tenants['7'].apps.crm.contacts.create, 1);
    const events = await (await fetch(`${NEW}/api/events?tenant=7`)).json();
    assert.equal(events[0].record.name, 'Counted Person');
    const none = await (await fetch(`${NEW}/api/counts?tenant=8`)).json();
    assert.equal(none.total.create, 0);
    await p.close();
  });

  await check('without server=1, nothing is sent', async () => {
    const before = arcade.events().length;
    const p = await page();
    await open(p, `${NEW}/#/crm/contacts/2`);
    await p.click('#btn-save');
    await p.waitForTimeout(300);
    assert.equal(arcade.events().length, before);
    await p.close();
  });

  await check('signin=1 asks to sign in, rejects a wrong password, then lets you in and out', async () => {
    const ctx = await browser.newContext();
    const p = await page(ctx);
    await open(p, `${NEW}/?signin=1#/crm`);
    assert.ok(await p.$('[data-testid="btn-signin"]'));
    await p.fill('[data-testid="signin-email"]', 'demo@example.com');
    await p.fill('[data-testid="signin-password"]', 'wrong');
    await p.click('[data-testid="btn-signin"]');
    assert.equal((await p.textContent('#signin-error')).trim(), "That password isn't right.");
    await p.fill('[data-testid="signin-password"]', 'arcade');
    await p.click('[data-testid="btn-signin"]');
    await p.waitForSelector('#app-crm');
    await p.reload(); await p.waitForSelector('#app-crm');
    await p.click('[data-testid="btn-signout"]');
    assert.ok(await p.$('[data-testid="btn-signin"]'));
    await ctx.close();
  });

  await check('test=1 marks the page ready and gives the same picture on every visit', async () => {
    const shots = [];
    for (let i = 0; i < 2; i += 1) {
      const p = await page();
      await open(p, `${NEW}/?test=1#/crm/contacts/2`);
      await p.waitForSelector('html[data-arcade-ready="1"]');
      assert.ok(await p.evaluate(() => document.documentElement.classList.contains('arcade-test')));
      shots.push(await p.screenshot());
      await p.close();
    }
    assert.ok(shots[0].equals(shots[1]));
  });

  await check('/r/2/ is release 2, /r/1/ and /latest/ match the files, and the address can still override', async () => {
    const p = await page();
    await open(p, `${NEW}/r/2/#/crm/deals`);
    assert.equal((await p.textContent('[data-testid="btn-new-deals"]')).trim(), '+ Add deal');
    await open(p, `${NEW}/r/2/?v=1#/crm/deals`);
    assert.equal((await p.textContent('[data-testid="btn-new-deals"]')).trim(), '+ New deal');
    await open(p, `${NEW}/r/1/#/crm/contacts`);
    const r1 = await html(p);
    await open(p, `${NEW}/#/crm/contacts`);
    assert.equal(await html(p), r1);
    const latest = fs.readFileSync(path.join(__dirname, '..', 'public', 'latest', 'index.html'), 'utf8').match(/'v':'(\d+)'/)[1];
    await open(p, `${NEW}/latest/#/crm/deals`);
    assert.equal((await p.textContent('[data-testid="btn-new-deals"]')).trim(), latest === '1' ? '+ New deal' : '+ Add deal');
    const res = await fetch(`${NEW}/latest`, { redirect: 'manual' });
    assert.equal(res.status, 301);
    await p.close();
  });

  await check('publishing tag v2 points /latest/ at release 2', async () => {
    const os = require('node:os');
    const { execFileSync } = require('node:child_process');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arcade-'));
    fs.cpSync(path.join(__dirname, '..', 'public'), path.join(tmp, 'public'), { recursive: true });
    fs.cpSync(path.join(__dirname, '..', 'tools'), path.join(tmp, 'tools'), { recursive: true });
    execFileSync(process.execPath, [path.join(tmp, 'tools', 'paths.js'), 'v2.0.0']);
    assert.match(fs.readFileSync(path.join(tmp, 'public', 'latest', 'index.html'), 'utf8'), /ARCADE_DEFAULTS=\{'v':'2'\}/);
    execFileSync(process.execPath, [path.join(tmp, 'tools', 'paths.js')]);
    assert.match(fs.readFileSync(path.join(tmp, 'public', 'latest', 'index.html'), 'utf8'), /ARCADE_DEFAULTS=\{'v':'2'\}/);
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  await check('office: a new shop order sends an email and a text, with a banner and an unread count', async () => {
    const p = await page();
    await open(p, `${NEW}/?office=1&test=1#/shop/orders/new`);
    await p.fill('#f-no', 'ORD-9001');
    await p.click('#btn-save');
    await p.waitForSelector('#arcade-notify .notif');
    const notes = await p.$$eval('#arcade-notify .notif', (n) => n.map((x) => x.textContent));
    assert.ok(notes.some((t) => t.includes('Order ORD-9001 received')));
    assert.match(await p.textContent('#btn-office'), /Office\s*3/);
    await p.click('#btn-office');
    await p.waitForSelector('#mail-list');
    assert.match(await p.textContent('#mail-list'), /Order ORD-9001 received/);
    await p.click('#nav-office-phone');
    assert.match(await p.textContent('#ph-body'), /order ORD-9001 received/);
    await p.close();
  });

  await check('office: no banner and no Office button unless office=1', async () => {
    const p = await page();
    await open(p, `${NEW}/#/shop/orders/new`);
    await p.fill('#f-no', 'ORD-9002');
    await p.click('#btn-save');
    await p.waitForTimeout(200);
    assert.equal(!!(await p.$('#arcade-notify')), false);
    assert.equal(!!(await p.$('#btn-office')), false);
    await p.close();
  });

  await check('office: the authenticator code is a standard 6-digit TOTP', async () => {
    const p = await page();
    await open(p, `${NEW}/#/office/alex/phone`);
    const r = await p.evaluate(() => { const o = window.ARCADE.core.office, me = o.person('alex'); return { s: o.secret(me), t: 1797877923864, c: o.totp(me, 1797877923864) }; });
    const crypto = require('node:crypto');
    const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = ''; for (const ch of r.s) bits += B32.indexOf(ch).toString(2).padStart(5, '0');
    const key = Buffer.from(bits.match(/.{8}/g).map((x) => parseInt(x, 2)));
    const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(Math.floor(r.t / 30000)));
    const h = crypto.createHmac('sha1', key).update(msg).digest(); const o = h[19] & 15;
    assert.equal(r.c, String((h.readUInt32BE(o) & 0x7fffffff) % 1000000).padStart(6, '0'));
    await p.close();
  });

  await check('annoyances: cookie banner, tour, support chat frame, slow screens, failing saves and shadow DOM', async () => {
    const ctx = await browser.newContext();
    let p = await page(ctx);
    await open(p, `${NEW}/?cookies=1&tour=1&frame=1#/crm/deals`);
    await p.waitForSelector('#cookie-banner'); await p.waitForSelector('#tour');
    for (let i = 0; i < 3; i += 1) await p.click('#btn-tour-next');
    assert.equal(!!(await p.$('#tour')), false);
    await p.click('#btn-cookies-reject');
    assert.equal(!!(await p.$('#cookie-banner')), false);
    await p.reload(); await p.waitForSelector('#app-crm');
    assert.equal(!!(await p.$('#cookie-banner')), false); assert.equal(!!(await p.$('#tour')), false);
    const fr = p.frameLocator('#help-frame');
    await fr.locator('#chat-email').fill('a@b.co'); await fr.locator('#chat-msg').fill('Help!'); await fr.locator('#chat-send').click();
    await p.waitForFunction(() => window.ARCADE.core.office.load().items.some((i) => i.subject === 'We got your message'));
    await ctx.close();
    p = await page();
    await open(p, `${NEW}/?slow=500#/crm/contacts`);
    assert.ok(await p.$('#loading'));
    await p.waitForSelector('#tbl-contacts');
    await open(p, `${NEW}/?flaky=1#/crm/contacts/2`);
    await p.click('#btn-save');
    assert.equal(await p.textContent('#toast'), 'Something went wrong. Try again.');
    assert.ok(await p.$('#drawer'));
    await open(p, `${NEW}/?shadow=1#/crm/contacts`);
    assert.ok(await p.$('arcade-action[data-testid="shadow-btn-new-contacts"]'));
    assert.equal(await p.evaluate(() => !!document.querySelector('#root a#btn-new-contacts')), false);
    await p.click('[data-testid="btn-new-contacts"]');
    await p.waitForSelector('#drawer');
    await p.close();
  });

  await check('form extras: file upload, rich text, date picker; fake sensitive data; release 3', async () => {
    const p = await page();
    await open(p, `${NEW}/?upload=1&rich=1&dates=1#/crm/contacts/2`);
    await p.setInputFiles('#f-attachment', { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
    assert.match(await p.textContent('#f-attachment-name'), /a\.txt/);
    await p.click('#f-notes'); await p.keyboard.type('Hello');
    assert.equal(await p.textContent('#f-notes'), 'Hello');
    await p.click('#f-last'); await p.waitForSelector('#datepicker');
    await p.click('[data-testid="dp-2026-11-10"]').catch(async () => { await p.click('[data-testid="dp-next"]'); await p.click('[data-testid="dp-2026-11-10"]'); });
    assert.equal(await p.inputValue('#f-last'), '2026-11-10');
    await open(p, `${NEW}/?sensitive=1#/care/patients`);
    assert.match(await p.textContent('#tbl-patients thead'), /SSN.*Date of birth.*Diagnosis/);
    assert.match(await p.textContent('#tbl-patients tbody'), /9\d\d-\d\d-\d{4}/);
    await open(p, `${NEW}/?v=3#/crm/deals`);
    assert.equal((await p.textContent('[data-testid="btn-new-deals"]')).trim(), '+ Create deal');
    await open(p, `${NEW}/?v=3#/books`);
    assert.equal((await p.$$('.tile')).length, 3);
    await open(p, `${NEW}/?v=3#/help`);
    assert.equal((await p.textContent('[data-testid="nav-tickets"]')).trim(), 'Requests');
    await p.close();
  });

  await check('mail: POST /api/mail lands in the Office inbox, with links that open in a new tab', async () => {
    const post = (body) => fetch(`${NEW}/api/mail?tenant=4`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    let res = await post({ to: 'pat@acme.test', from: 'Acme <hello@acme.test>', subject: 'Confirm your email', text: 'Click https://acme.test/confirm?t=1 to confirm.' });
    assert.equal(res.status, 201);
    res = await post({ to: ['pat@acme.test'], subject: 'Your receipt', html: '<p>Thanks! <a href="https://acme.test/r/9">View receipt</a></p><script>parent.hacked=1</script>' });
    assert.equal(res.status, 201);
    assert.equal((await post({ subject: 'no recipient', text: 'x' })).status, 400);
    const back = await (await fetch(`${NEW}/api/mail?tenant=4&to=pat@acme.test`)).json();
    assert.deepEqual(back.map((m) => m.subject), ['Confirm your email', 'Your receipt']);
    const p = await page();
    await open(p, `${NEW}/?server=1&tenant=4&office=1#/office/alex/mail`);
    await p.waitForFunction(() => window.ARCADE.core.office.person('pat@acme.test'));
    await open(p, `${NEW}/?server=1&tenant=4&office=1#/office/${await p.evaluate(() => window.ARCADE.core.office.person('pat@acme.test').key)}/mail`);
    await p.waitForSelector('#mail-list a');
    assert.match(await p.textContent('#mail-list'), /Confirm your email[\s\S]*|Your receipt/);
    await p.click('#mail-list a:has-text("Confirm your email")');
    const link = await p.waitForSelector('#mail-open .mbody a');
    assert.equal(await link.getAttribute('href'), 'https://acme.test/confirm?t=1');
    assert.equal(await link.getAttribute('target'), '_blank');
    await p.click('#mail-list a:has-text("Your receipt")');
    await p.waitForSelector('#mail-html');
    const a = p.frameLocator('#mail-html').locator('a');
    assert.equal(await a.textContent(), 'View receipt');
    assert.equal(await p.evaluate(() => window.hacked), undefined);
    assert.equal(await p.$$eval('#mail-list a', (l) => l.length), 2);
    await p.close();
    assert.equal((await (await fetch(`${NEW}/api/mail?tenant=4`, { method: 'DELETE' })).json()).cleared, 2);
  });

  await check('checkout', async () => {
    const p = await page();
    const pay = async (card) => {
      for (const [id, v] of [['#co-email', 'casey@example.com'], ['#co-name', 'Casey'], ['#co-card', card], ['#co-exp', '12/30'], ['#co-cvc', '123'], ['#co-zip', '94110']]) await p.fill(id, v);
      await p.click('#btn-pay');
    };
    const err = async () => (await p.waitForSelector('#co-error')).textContent();
    await open(p, `${NEW}/?checkout=1&office=1&test=1#/shop/products`);
    await p.waitForSelector('table tbody tr');
    await p.click('table tbody tr');
    await p.click('#btn-buy');
    await p.waitForSelector('#co-form');
    await pay('4000 0000 0000 0002'); assert.match(await err(), /declined/);
    await pay('4000 0000 0000 9995'); assert.match(await err(), /insufficient/);
    await pay('4242 4242 4242 4241'); assert.match(await err(), /incorrect/);
    await pay('4000 0025 0000 3155'); await p.click('#btn-3ds-fail'); assert.match(await err(), /bank/);
    await pay('4000 0025 0000 3155'); await p.click('#btn-3ds-ok');
    const order = await (await p.waitForSelector('#co-ref')).textContent();
    await p.click('#btn-co-view');
    await p.waitForSelector('table tbody tr');
    assert.ok((await p.textContent('table tbody')).includes(order.replace('#', '')));
    await open(p, `${NEW}/?checkout=1&office=1&test=1#/pay/transactions`);
    await p.click('#btn-take');
    await p.fill('#co-amount', '77');
    await pay('4242 4242 4242 4242');
    assert.equal(await (await p.waitForSelector('#co-paid')).textContent(), '$77');
    await open(p, `${NEW}/?checkout=1&office=1&test=1#/office/casey/mail`);
    await p.waitForSelector('#mail-list a');
    await p.waitForFunction(() => (document.querySelector('#mail-list').textContent.match(/receipt/gi) || []).length >= 2);
    await open(p, `${NEW}/#/shop/products/1`);
    assert.equal(!!(await p.$('#btn-buy')), false);
    await p.close();
  });

  await check('the headline shows one of the ten avatars', async () => {
    const p = await page();
    await open(p, `${NEW}/`);
    const img = await p.waitForSelector('.lobby h1 img.lobby-glyph');
    assert.ok(await img.evaluate((i) => i.complete && i.naturalWidth > 0));
    assert.equal((await p.textContent('.lobby h1')).trim(), 'SaaS Arcade');
    await open(p, `${NEW}/r/2/?test=1`);
    assert.equal(await p.getAttribute('.lobby-glyph', 'data-avatar'), fs.readFileSync(path.join(__dirname, '..', 'public', 'logo.js'), 'utf8').match(/'([a-z]+)'/)[1]);
    assert.ok(await p.$eval('.lobby-glyph', (i) => i.complete && i.naturalWidth > 0));
    await p.close();
  });

  await check('The Office row opens each tool with its setting on', async () => {
    const p = await page();
    for (const [tool, sel] of [['mail', '#mail-list'], ['phone', '#phone'], ['checkout', '#co-form'], ['settings', '#panel-form']]) {
      await open(p, `${NEW}/`);
      await p.click(`#card-office-${tool}`);
      await p.waitForSelector(sel);
    }
    await open(p, `${NEW}/`);
    assert.equal(await p.$$eval('#office-grid a', (l) => l.length), 7);
    await p.close();
  });

  await check('office: each tool clears on its own', async () => {
    const p = await page();
    await open(p, `${NEW}/?office=1#/office/alex/mail`);
    await p.waitForSelector('#mail-list a');
    await p.click('#btn-office-clear');
    await p.waitForSelector('#mail-list .empty');
    await open(p, `${NEW}/?office=1#/office/alex/calendar`);
    assert.match(await p.textContent('#main'), /Quarterly review/);
    await open(p, `${NEW}/?office=1#/office/alex/wallet`);
    assert.equal(!!(await p.$('#btn-office-clear')), false);
    await p.close();
  });

  await check('reset buttons: Reset all apps clears the Office too; Reset Office apps leaves the apps', async () => {
    const p = await page();
    const mails = async () => { await open(p, `${NEW}/?office=1#/office/alex/mail`); return p.$$eval('#mail-list a', (l) => l.length); };
    await open(p, `${NEW}/?office=1#/shop/orders/new`);
    await p.fill('#f-no', 'ORD-1');
    await p.click('#btn-save');
    assert.ok(await mails() > 0);
    await open(p, `${NEW}/`);
    await p.click('#btn-reset-office');
    assert.equal(await mails(), 1);
    await open(p, `${NEW}/`);
    assert.match(await p.textContent('#card-shop'), /edited/);
    await p.click('#btn-reset-all');
    await p.waitForTimeout(100);
    assert.doesNotMatch(await p.textContent('#card-shop'), /edited/);
    await open(p, `${NEW}/`);
    assert.equal(await p.textContent('#link-office'), 'The Office');
    assert.equal(!!(await p.$('.lobby-head #btn-panel')), false);
    await p.close();
  });

  await check('shared=1: two separate browsers share records and the Office; sign-in stays per browser', async () => {
    const ctxA = await browser.newContext(); const ctxB = await browser.newContext();
    const a = await page(ctxA); const b = await page(ctxB);
    const U = `${NEW}/?server=1&shared=1&tenant=9&office=1&test=1`;
    await open(a, `${U}#/crm/deals`); await open(b, `${U}#/crm/deals`);
    await a.waitForSelector('html[data-arcade-shared="1"]'); await b.waitForSelector('html[data-arcade-shared="1"]');
    await open(a, `${U}#/crm/deals/new`);
    await a.fill('#f-deal', 'Shared Deal 42');
    await a.click('#btn-save');
    await b.waitForFunction(() => document.body.textContent.includes('Shared Deal 42'), null, { timeout: 10000 });
    await open(b, `${U}#/shop/orders/new`);
    await b.fill('#f-no', 'ORD-777');
    await b.click('#btn-save');
    await open(a, `${U}#/office/alex/mail`);
    await a.waitForFunction(() => document.body.textContent.includes('ORD-777'), null, { timeout: 10000 });
    await open(a, `${U}#/`);
    await a.click('#btn-reset-all');
    await open(b, `${U}#/crm/deals`);
    await b.waitForFunction(() => !document.body.textContent.includes('Shared Deal 42'), null, { timeout: 10000 });
    const c = await page(await browser.newContext());
    await open(c, `${NEW}/?tenant=9#/crm/deals`);
    assert.doesNotMatch(await c.textContent('body'), /Shared Deal 42/);
    const st = await (await fetch(`${NEW}/api/store?tenant=9`)).json();
    assert.ok(st.ver > 0);
    assert.ok(!st.changes.some((x) => /signed-in|session/.test(x.k)));
    assert.equal((await fetch(`${NEW}/api/store?tenant=9`, { method: 'POST', body: '{"set":[{"k":5}]}' })).status, 400);
    await fetch(`${NEW}/api/store?tenant=9`, { method: 'DELETE' });
    await ctxA.close(); await ctxB.close(); await c.context().close();
  });

  await check('demo help buttons: left of Reset all apps on the lobby, after the Tasks heading on Task Board', async () => {
    const p = await page();
    const spots = () => p.$$eval('[data-demi]', (l) => l.map((x) => x.parentElement.tagName + '|' + (x.nextElementSibling ? x.nextElementSibling.id : '') + '|' + x.getAttribute('data-demi') + '|' + (x.getAttribute('data-demos') || '')).join());
    await open(p, `${NEW}/`);
    assert.equal(await spots(), 'DIV|btn-reset-all||');
    assert.equal(await p.$$eval('[data-demi-playlist]', (l) => l.length), 0);
    await open(p, `${NEW}/#/pm/tasks`);
    assert.equal(await spots(), 'H2||edit-task|edit-task');
    for (const r of ['#/crm', '#/crm/deals', '#/pm', '#/pm/projects', '#/help/tickets']) {
      await open(p, `${NEW}/${r}`);
      assert.equal(await p.$$eval('[data-demi],[data-demi-playlist]', (l) => l.length), 0, r);
    }
    assert.match(fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8'), /demiguide\.com\/v1\/demi\.js" data-app="2b87ca8e13a52d6a" data-launcher="off" async/);
    await p.close();
  });

  await check('settings panel and play', async () => {
    const p = await page();
    await open(p, `${NEW}/?panel=1#/`);
    await p.click('#btn-panel');
    await p.check('#set-office');
    assert.match(await p.textContent('#panel-link'), /office=1/);
    await p.click('#btn-panel-apps');
    await p.waitForSelector('#panel-note');
    await open(p, `${NEW}/play/#/shop`);
    assert.equal(!!(await p.$('#btn-office')), true);
    await open(p, `${NEW}/?office=1`);
    assert.equal(!!(await p.$('.lobby-head #btn-office')), false);
    await p.close();
  });

  await browser.close();
  newServer.close(); oldServer.close();
  const failed = results.filter((r) => r[0] === 'FAIL').length;
  console.log(`\n${results.length - failed} of ${results.length} passed`);
  process.exit(failed ? 1 : 0);
})();
