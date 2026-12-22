'use strict';
const http = require('node:http');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createArcade } = require('../server.js');
let U;
(async () => {
  const server = http.createServer(createArcade().handler);
  await new Promise((r) => server.listen(0, r));
  U = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch(); const errs = [];
  async function fresh(q, h) { const c = await b.newContext(); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(U + q + (h || '#/crm')); await p.waitForSelector('#root > *'); return p; }
  const signin = async (p, email, pw) => { await p.fill('#auth-email', email); await p.fill('#auth-password', pw); await p.click('#btn-signin'); };
  const code = async (p) => p.evaluate(() => { const o = window.ARCADE.core.office; const it = o.load().items.filter(i => i.code).pop(); return it && it.code; });
  // level 1
  let p = await fresh('?security=1'); await signin(p, 'jordan@example.com', 'nope'); assert.equal(await p.textContent('#signin-error'), "That password isn't right.");
  await signin(p, 'jordan@example.com', 'arcade'); await p.waitForSelector('#app-crm'); assert.equal(await p.textContent('#role-tag'), 'Staff');
  await p.goto(U + '?security=1#/crm/contacts/2'); await p.waitForSelector('#btn-delete'); await p.click('#btn-delete'); assert.equal(await p.textContent('#toast'), "Your role (Staff) can't delete records.");
  // level 2
  p = await fresh('?security=2&office=1'); await signin(p, 'alex@example.com', 'arcade'); await p.waitForSelector('#code-form');
  const c2 = await code(p); assert.deepEqual(await p.$$eval('.notif', n => n.map(x => x.getAttribute('data-code'))), [c2]); await p.fill('#auth-code', c2); await p.click('#btn-verify'); await p.waitForSelector('#app-crm');
  // level 3
  p = await fresh('?security=3&test=1'); await signin(p, 'alex@example.com', 'arcade'); await p.waitForSelector('#totp-form');
  const t = await p.evaluate(() => { const o = window.ARCADE.core.office; return o.totp(o.person('alex')); }); await p.fill('#auth-totp', t); await p.click('#btn-verify'); await p.waitForSelector('#app-crm');
  // level 4 sms
  p = await fresh('?security=4'); await signin(p, 'casey@example.com', 'arcade'); await p.waitForSelector('#code-form'); await p.fill('#auth-code', await code(p)); await p.click('#btn-verify'); await p.waitForSelector('#app-crm'); assert.equal(await p.textContent('#role-tag'), 'Customer');
  // level 5 captcha
  p = await fresh('?security=5&test=1'); const cap = await p.evaluate(() => JSON.parse(sessionStorage.getItem('arcade:captcha')).text);
  await p.fill('#auth-captcha', cap); await signin(p, 'alex@example.com', 'arcade'); await p.waitForSelector('#app-crm');
  // push
  p = await fresh('?security=push'); await signin(p, 'alex@example.com', 'arcade'); await p.waitForSelector('#push-wait');
  const p2 = await p.context().newPage(); await p2.goto(U + '?security=push#/office/alex/phone'); await p2.click('#ph-tab-approvals'); await p2.click('[data-testid="btn-approve"]');
  await p.waitForSelector('#app-crm', { timeout: 5000 });
  // sso
  p = await fresh('?security=sso'); await p.click('#btn-sso'); await p.waitForSelector('#idp-form'); await p.fill('#idp-email', 'alex@example.com'); await p.fill('#idp-password', 'arcade'); await p.click('#btn-idp'); await p.waitForSelector('#app-crm');
  // signup + forgot + invite + lockout + stepup
  p = await fresh('?security=1&lockout=3&stepup=1', '#/signup'); await p.fill('#signup-name', 'Pat Lee'); await p.fill('#signup-email', 'pat@acme.test'); await p.fill('#signup-password', 'longpassword'); await p.click('#btn-signup');
  await p.fill('#signup-code', await code(p)); await p.click('#btn-verify'); await p.waitForSelector('#lobby-grid');
  await p.goto(U + '?security=1&lockout=3&stepup=1#/invite'); await p.fill('#invite-email', 'sam@acme.test'); await p.selectOption('#invite-role', 'Contractor'); await p.click('#btn-invite'); assert.match(await p.textContent('#auth-note'), /Invite sent to sam@acme.test/);
  const link = await p.evaluate(() => window.ARCADE.core.office.load().items.filter(i => i.to === 'sam@acme.test').pop().link);
  await p.goto(U + '?security=1&stepup=1#/crm/contacts/2'); await p.waitForSelector('#btn-delete'); await p.click('#btn-delete'); await p.waitForSelector('#step-form'); await p.fill('#step-code', await code(p)); await p.click('#btn-step'); await p.waitForSelector('#btn-delete'); await p.click('#btn-delete'); await p.click('#btn-delete'); assert.equal(await p.textContent('#toast'), 'Deleted');
  await p.click('#btn-signout'); await p.waitForSelector('#auth-form');
  await p.goto(U + '?security=1#/'); await p.waitForSelector('#lobby-grid');
  await p.goto(U + '?security=1' + link); await p.waitForSelector('#join-form'); await p.fill('#join-name', 'Sam Ray'); await p.fill('#join-password', 'longpassword'); await p.click('#btn-join'); await p.waitForSelector('#lobby-grid');
  await p.goto(U + '?security=1#/crm'); assert.equal(await p.textContent('#role-tag'), 'Contractor'); await p.click('#btn-signout'); await p.goto(U + '?security=1&lockout=3#/crm'); await p.waitForSelector('#auth-form');
  for (let i = 0; i < 3; i++) await signin(p, 'pat@acme.test', 'bad'); assert.match(await p.textContent('#signin-error'), /now locked/);
  await signin(p, 'pat@acme.test', 'longpassword'); assert.match(await p.textContent('#signin-error'), /locked after too many tries/);
  await p.goto(U + '?security=1#/forgot'); await p.fill('#forgot-email', 'pat@acme.test'); await p.click('#btn-forgot');
  const rl = await p.evaluate(() => window.ARCADE.core.office.load().items.filter(i => i.to === 'pat@acme.test' && i.link && i.link.startsWith('#/reset')).pop().link);
  await p.goto(U + '?security=1' + rl); await p.fill('#reset-password', 'newpassword1'); await p.click('#btn-reset-password'); await p.waitForTimeout(500); assert.match(await p.textContent('#root'), /Your password is saved/);
  await signin(p, 'pat@acme.test', 'newpassword1'); await p.waitForSelector('#app-crm');
  await p.goto(U + '?security=1#/'); await p.waitForSelector('#lobby-grid');
  // timeout
  p = await fresh('?security=1&timeout=2s'); await signin(p, 'alex@example.com', 'arcade'); await p.waitForSelector('#app-crm'); await p.waitForTimeout(3500); assert.match(await p.textContent('#auth-note'), /signed out after 2 seconds/);
  // passkey
  p = await fresh('?security=passkey', '#/signup'); const cdp = await p.context().newCDPSession(p); await cdp.send('WebAuthn.enable'); await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true } });
  await p.fill('#signup-name', 'Kim Lo'); await p.fill('#signup-email', 'kim@acme.test'); await p.click('#btn-signup'); await p.fill('#signup-code', await code(p)); await p.click('#btn-verify'); await p.waitForSelector('#lobby-grid');
  await p.click('#btn-signout'); await p.goto(U + '?security=passkey#/crm'); await p.click('#btn-passkey'); await p.waitForSelector('#app-crm');
  // per-app lock remembered without the setting in the address
  { const c = await b.newContext(); p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(U + '?security=1#/pm'); await p.waitForSelector('#auth-form');
    await p.goto(U + '#/pm/tasks'); await p.reload(); await p.waitForSelector('#auth-form');
    await p.goto(U + '#/ads'); await p.reload(); await p.waitForSelector('#app-ads'); assert.equal(await p.getAttribute('#btn-lock', 'data-state'), 'open');
    await p.goto(U + '#/'); await p.reload(); await p.waitForSelector('#lobby-grid'); await p.click('#card-pm a, #card-pm'); await p.waitForSelector('#auth-form');
    await signin(p, 'alex@example.com', 'arcade'); await p.waitForSelector('#app-pm'); assert.equal(await p.getAttribute('#btn-lock', 'data-state'), 'locked');
    await p.goto(U + '#/pm/tasks'); await p.reload(); await p.waitForSelector('#app-pm');
    const st = await c.storageState(); const c2 = await b.newContext({ storageState: st }); const q = await c2.newPage(); await q.goto(U + '#/pm/tasks'); await q.waitForSelector('#app-pm'); await c2.close();
    await p.click('#btn-signout'); await p.waitForSelector('#auth-form'); await p.goto(U + '#/pm/tasks'); await p.reload(); await p.waitForSelector('#auth-form');
    await p.goto(U + '?security=0#/pm'); await p.waitForSelector('#app-pm'); await p.goto(U + '#/pm'); await p.reload(); await p.waitForSelector('#app-pm'); await c.close(); }
  { const c = await b.newContext(); p = await c.newPage();
    await p.goto(U + '?security=3&enforce=0#/crm'); await p.waitForSelector('#auth-form'); await p.goto(U + '#/crm/deals'); await p.reload(); await p.waitForSelector('#auth-form');
    assert.equal(await p.getAttribute('#btn-lock', 'data-state'), 'loose'); await p.click('#btn-signin'); await p.waitForSelector('#totp-form'); await p.click('#btn-verify'); await p.waitForSelector('#app-crm'); await c.close(); }
  // invite only
  p = await fresh('?security=invite', '#/signup'); assert.match(await p.textContent('#auth-card'), /need an invite/);
  assert.deepEqual(errs, []); await b.close(); server.close(); console.log('security: all sign-in paths passed');
})().catch(e => { console.log('FAILED', e.message.split('\n')[0]); console.log(e.stack.split('\n').filter(l=>l.includes('security.js')).slice(0,2).join(' | '));process.exit(1); });
