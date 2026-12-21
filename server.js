#!/usr/bin/env node
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' };
const ACTIONS = ['create', 'update', 'delete', 'reset', 'reset-all', 'signin', 'signout', 'message'];

function createArcade() {
  let events = [];
  let mail = [];
  let mailSeq = 0;
  const stores = new Map();
  const store = (t) => stores.get(t) || stores.set(t, { ver: 0, keys: new Map() }).get(t);
  const blank = () => Object.fromEntries(ACTIONS.map((a) => [a, 0]));

  function counts(filter) {
    const out = { total: blank(), tenants: {} };
    for (const e of events) {
      if (filter.tenant && String(e.tenant) !== String(filter.tenant)) continue;
      if (filter.app && e.app !== filter.app) continue;
      out.total[e.action] += 1;
      const t = (out.tenants[e.tenant] ||= { total: blank(), apps: {} });
      t.total[e.action] += 1;
      if (e.app) {
        const a = (t.apps[e.app] ||= {});
        const key = e.entity || '_app';
        a[key] ||= blank();
        a[key][e.action] += 1;
      }
    }
    out.events = events.filter((e) => (!filter.tenant || String(e.tenant) === String(filter.tenant)) && (!filter.app || e.app === filter.app)).length;
    return out;
  }

  function json(res, code, body) {
    res.writeHead(code, { 'content-type': TYPES['.json'], 'cache-control': 'no-store' });
    res.end(JSON.stringify(body, null, 2));
  }

  function readBody(req) {
    return new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on('data', (c) => {
        size += c.length;
        if (size > 512 * 1024) { reject(new Error('too large')); req.destroy(); return; }
        chunks.push(c);
      });
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      req.on('error', reject);
    });
  }

  async function api(req, res, url) {
    const route = url.pathname.replace(/\/+$/, '');
    const filter = { tenant: url.searchParams.get('tenant'), app: url.searchParams.get('app') };
    if (route === '/api/health') return json(res, 200, { ok: true });
    if (route === '/api/events' && req.method === 'POST') {
      let e;
      try { e = JSON.parse(await readBody(req)); } catch { return json(res, 400, { error: 'Send one event as JSON.' }); }
      if (!e || !ACTIONS.includes(e.action)) return json(res, 400, { error: `action must be one of ${ACTIONS.join(', ')}` });
      const event = {
        n: events.length + 1,
        at: new Date().toISOString(),
        tenant: Number(e.tenant) || 1,
        release: Number(e.release) || 1,
        app: typeof e.app === 'string' ? e.app : null,
        entity: typeof e.entity === 'string' ? e.entity : null,
        action: e.action,
        id: e.id ?? null,
        record: e.record && typeof e.record === 'object' ? e.record : null,
      };
      events.push(event);
      if (events.length > 50000) events = events.slice(-50000);
      return json(res, 201, { ok: true, n: event.n });
    }
    if (route === '/api/events' && req.method === 'GET') {
      const since = Number(url.searchParams.get('since')) || 0;
      return json(res, 200, events.filter((e) => e.n > since && (!filter.tenant || String(e.tenant) === filter.tenant) && (!filter.app || e.app === filter.app)));
    }
    if (route === '/api/events' && req.method === 'DELETE') {
      const before = events.length;
      events = filter.tenant ? events.filter((e) => String(e.tenant) !== filter.tenant) : [];
      return json(res, 200, { ok: true, cleared: before - events.length });
    }
    if (route === '/api/counts' && req.method === 'GET') return json(res, 200, counts(filter));
    if (route === '/api/store' && req.method === 'GET') {
      const st = store(Number(url.searchParams.get('tenant')) || 1);
      const since = Number(url.searchParams.get('since')) || 0;
      const changes = [];
      for (const [k, e] of st.keys) if (e.ver > since) changes.push({ k, v: e.v, by: e.by });
      return json(res, 200, { ver: st.ver, changes });
    }
    if (route === '/api/store' && req.method === 'POST') {
      let b;
      try { b = JSON.parse(await readBody(req)); } catch { return json(res, 400, { error: 'Send JSON: {set: [{k, v}], by}. v null removes the key.' }); }
      const set = Array.isArray(b && b.set) ? b.set : [];
      if (!set.length || set.some((x) => !x || typeof x.k !== 'string' || !x.k || x.k.length > 200 || (x.v !== null && typeof x.v !== 'string'))) return json(res, 400, { error: 'set must list {k, v} with string keys and string or null values.' });
      const st = store(Number(url.searchParams.get('tenant')) || 1);
      for (const x of set) { st.ver += 1; st.keys.set(x.k, { v: x.v, ver: st.ver, by: String(b.by || '').slice(0, 40) }); }
      if (st.keys.size > 2000) return json(res, 413, { error: 'Too many keys for one customer.' });
      return json(res, 200, { ok: true, ver: st.ver });
    }
    if (route === '/api/store' && req.method === 'DELETE') {
      const t = url.searchParams.get('tenant');
      if (t) stores.delete(Number(t) || 1); else stores.clear();
      return json(res, 200, { ok: true });
    }
    if (route === '/api/mail' && req.method === 'POST') {
      let m;
      try { m = JSON.parse(await readBody(req)); } catch { return json(res, 400, { error: 'Send one message as JSON: {to, from, subject, text, html}.' }); }
      const to = [].concat(m && m.to || []).map((x) => String(x).trim().toLowerCase()).filter((x) => /^[^@\s]+@[^@\s]+$/.test(x));
      if (!to.length) return json(res, 400, { error: 'to must be an email address, or a list of them.' });
      if (typeof m.text !== 'string' && typeof m.html !== 'string') return json(res, 400, { error: 'Send text, html, or both.' });
      const tenant = Number(url.searchParams.get('tenant') || m.tenant) || 1;
      const ids = to.map((addr) => {
        mailSeq += 1;
        mail.push({ id: mailSeq, at: new Date().toISOString(), tenant, to: addr, from: String(m.from || 'no-reply@example.com').slice(0, 300), subject: String(m.subject || '(no subject)').slice(0, 500), text: typeof m.text === 'string' ? m.text : '', html: typeof m.html === 'string' ? m.html : '' });
        return mailSeq;
      });
      if (mail.length > 5000) mail = mail.slice(-5000);
      return json(res, 201, { ok: true, ids });
    }
    if (route === '/api/mail' && req.method === 'GET') {
      const since = Number(url.searchParams.get('since')) || 0;
      const to = (url.searchParams.get('to') || '').toLowerCase();
      return json(res, 200, mail.filter((m) => m.id > since && (!filter.tenant || String(m.tenant) === filter.tenant) && (!to || m.to === to)));
    }
    if (route === '/api/mail' && req.method === 'DELETE') {
      const before = mail.length;
      mail = filter.tenant ? mail.filter((m) => String(m.tenant) !== filter.tenant) : [];
      return json(res, 200, { ok: true, cleared: before - mail.length });
    }
    return json(res, 404, { error: 'Not found. Try /api/counts, /api/events, /api/mail or /api/health.' });
  }

  const handler = async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('access-control-allow-methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('access-control-allow-headers', 'content-type');
    res.setHeader('access-control-allow-private-network', 'true');
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    if (url.pathname.startsWith('/api/') || url.pathname === '/api') return api(req, res, url);
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.normalize(path.join(ROOT, rel));
    const type = TYPES[path.extname(file)];
    if (!file.startsWith(ROOT + path.sep) || !type || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      if (type === undefined && fs.existsSync(path.join(file, 'index.html'))) { res.writeHead(301, { location: url.pathname + '/' }); res.end(); return; }
      res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return;
    }
    res.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  };

  return { handler, events: () => events };
}

module.exports = { createArcade };

if (require.main === module) {
  const port = Number(process.env.PORT) || 8787;
  const { handler } = createArcade();
  http.createServer(handler).listen(port, () => {
    console.log(`Arcade: http://localhost:${port}/?server=1`);
    console.log(`Counts: http://localhost:${port}/api/counts`);
  });
}
