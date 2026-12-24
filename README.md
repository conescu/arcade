<p align="center"><img src="docs/banner.png" alt="SaaS Arcade: Automation playground for agents" width="100%"></p>

<h1 align="center">SaaS Arcade</h1>
<p align="center"><b>Automation playground for agents</b></p>
<p align="center">Break realistic SaaS apps on purpose, publish releases on cue, count every write in server mode, and prove your automation before it touches a real customer.<br>Comes with a pretend office: email, a phone and a wallet.</p>

<p align="center">
  <a href="https://arcade.demiguide.com"><b>Play it live</b></a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#test-settings">Settings</a> ·
  <a href="#server">Server</a> ·
  <a href="LICENSE">MIT license</a>
</p>

<p align="center"><img src="docs/lobby.png" alt="The lobby, full of SaaS apps" width="90%"></p>

## What's inside

| Part | What you get |
|---|---|
| **SaaS apps** | CRM, HR, help desk, store, books, payments, project boards and more. Tables, boards, side panels, a visual editor. Seeded fake data that resets with one button. |
| **The Office** | Mail, a phone with texts, a working authenticator app and sign-in approvals, a wallet of test cards, a calendar and files. Apps send real-looking receipts, codes and invites here. |
| **Checkout** | Buy from Shop Stand or take a payment in Pay Gateway with test cards that succeed, decline, run out of money or ask the bank to check. No real money moves. |
| **Accounts and security** | Sign-up, password reset, invites, roles, lockout, timeouts, email and text codes, authenticator, push approval, single sign-on and passkeys, in five security levels. |
| **Releases** | Publish release 2 or 3 and buttons move, labels change and colors shift, so you can see what breaks. Every release has its own address. |
| **Annoyances** | Cookie banners, product tours, slow screens, failing saves, iframes, shadow DOM, date pickers, rich text and file uploads. |
| **Server mode** | An optional tiny server that counts every save, delete and reset, and accepts email from your own tests. |

Everything is off until you turn it on in the address, so the plain site stays exactly the same from one visit to the next.

<p align="center">
  <img src="docs/office-row.png" alt="The Office row in the lobby" width="49%">
  <img src="docs/office-mail.png" alt="An order email in the Office" width="49%">
</p>
<p align="center">
  <img src="docs/phone.png" alt="The authenticator app on the Office phone" width="49%">
  <img src="docs/checkout.png" alt="A test checkout asking the bank to confirm" width="49%">
</p>

## Quick start

**Use it now.** Open https://arcade.demiguide.com. Try https://arcade.demiguide.com/play/ for everything turned on.

**Run your own copy.** No build step and no dependencies:

```sh
git clone https://github.com/conescu/arcade.git
cd arcade
npm start            # http://localhost:8787, with the server
```

Or open `public/index.html` directly, or host the `public` folder on any static host (GitHub Pages, Netlify,
Render, Cloudflare Pages). Docker works too: `docker build -t arcade . && docker run -p 8787:8787 arcade`.

**Run the checks.** `npm install playwright && npm test`.

## Test settings
Add these to the address, before the `#`: `https://arcade.demiguide.com/?v=2&test=1#/crm`.
They also work after the route (`#/crm?v=2`), but a link click drops them there, so prefer the first form.
With no settings, every app screen is exactly the original, except a small help button after Task Board's Tasks heading and Ad Server's Creatives fields "Subline", "Campaign" and "Format", now "Supporting text", "Campaign name" and "Ad format". The lobby has also changed.

| Setting | What it does |
|---|---|
| `v=2` | Release 2: five deliberate changes, listed in `releases.js`. |
| `test=1` | Turns off animations, transitions and the blinking cursor. Sets `data-arcade-ready="1"` on `<html>` once fonts have loaded. Data and dates are already fixed (every date counts from Dec 1, 2026). |
| `toasts=0` | No pop-up messages. With messages on, each one disappears after about 2 seconds and its text is removed from the page. |
| `tenant=3` | A different customer: different starting data, saved separately in the browser. `tenant=1` is the default data. |
| `server=1` | Sends every create, update, delete, reset, sign-in and sign-out to the server that served the page. `server=http://localhost:8787` sends to another one. |
| `shared=1` | With `server=1`: separate browsers share the same records, Office and accounts. See [Shared state](#shared-state). |
| `signin=1` | A sign-in page before any app. Any email; the password is `arcade`. Sign out is in the top bar. |

![Sign-in page](docs/arcade-signin.png)
![Pipeline CRM on release 2](docs/arcade-v2-crm.png)

| `office=1` | An Office button in every app, with an unread count, and notification banners. The Office itself is always at `#/office`. |
| `notify=0` / `notify=quiet` | With `office=1`: no banners. Messages still arrive in the Office. |

| `security=1` … `5` | Sign-in with: 1 password, 2 password and emailed code, 3 password and authenticator code, 4 password and text-message code, 5 password and picture puzzle. |
| `security=push` / `sso` / `passkey` / `invite` | Password and approval on the phone; single sign-on through a separate "Arcade ID" page; passkeys only; invite only (no sign-up). |
| `lockout=5` | With a security level: lock the account after 5 wrong tries, and email an unlock link. |
| `timeout=10` / `timeout=30s` | With a security level: sign out after 10 minutes (or 30 seconds) without a click or key press. |
| `stepup=1` | With a security level: ask for a new code before deleting or resetting. |
| `newdevice=1` | With a security level: email a "new sign-in" warning the first time a browser signs in. |
| `role=staff` | Without a security level: act as Staff (can't delete or reset), Contractor or Customer (view only). |

| `cookies=1` | A cookie banner (Accept all, Reject all, Settings), remembered once answered. |
| `tour=1` | A three-step product tour the first time each app opens. |
| `slow=800` | Each screen shows a loading skeleton for 800 ms first (up to 10000). |
| `flaky=0.3` | 30% of saves fail with "Something went wrong. Try again." `flaky=1` fails every save. With `test=1` the pattern repeats. |
| `frame=1` | A support chat in an iframe, bottom right. Sending it emails you through the Office. |
| `shadow=1` | The "+ New" button lives inside an open shadow root (`<arcade-action>`). |
| `upload=1` / `rich=1` / `dates=1` | Record forms gain a file upload, a rich-text Notes box, or a custom date picker in place of the browser's. |
| `sensitive=1` | Fake sensitive data: SSNs (900-range, never real), birth dates, diagnoses and phones in Care Records; SSNs, salaries and home addresses in People HR; test card numbers and CVCs in Pay Gateway and Shop Stand. |

## Accounts and security
With any security level, the arcade asks for sign-in first. Built-in people: alex (Admin), jordan
(Staff), taylor (Contractor) and casey (Customer) `@example.com`, all with the password `arcade`.

- `#/signup` creates an account (an Admin) after an emailed code. `#/forgot` emails a reset link.
  Admins invite teammates with a role from the Invite button; the invite arrives in that person's mail.
- Codes and links arrive in the Office. Approvals are in Office, Phone, Approvals.
- Roles: Staff can't delete or reset. Contractor and Customer can only look.
- Passkeys use the browser's real passkey prompt (Playwright's virtual authenticator works).
- Hooks: `auth-email`, `auth-password`, `btn-signin`, `auth-code`, `auth-totp`, `btn-verify`,
  `auth-captcha`, `btn-sso`, `idp-email`, `idp-password`, `btn-idp`, `btn-passkey`, `link-signup`,
  `link-forgot`, `btn-signout`, `btn-invite-open`, `step-code`, `btn-step`, `role-tag`.

## Office
`#/office/<person>/<tool>`: Mail, Phone (texts, an authenticator app, sign-in approvals), Wallet (test
cards), Calendar and Files. Four people come built in: alex (Admin), jordan (Staff), taylor (Contractor)
and casey (Customer), all `@example.com`. Messages go to whoever is signed in, or the person last opened.

- Creating a record sends a message in these apps: Shop Stand orders (email and text), Help Desk tickets,
  Pay Gateway transactions (approval request), People HR time off (calendar invite), Ledger Books invoices
  (email and file), File Vault signature requests, Course Hub learners and Care Records appointments (text).
- Banners carry `data-testid="notify"` and, for codes, `data-code`. They leave the page after 6 seconds.
- The authenticator is standard TOTP (SHA-1, 6 digits, 30 seconds). The secret and `otpauth://` link are
  under "Set up on another device". With `test=1` the clock is fixed, so the code never changes.
- With `server=1`, every message is also sent to the server as a `message` event, so
  `GET /api/events?tenant=1` returns codes without opening the page.
- Messages are kept per browser. Two tabs in the same browser see each other's messages right away.

## Checkout
`checkout=1` adds "Buy now" (`#btn-buy`) to Shop Stand products and "Take a payment" (`#btn-take`) to Pay
Gateway transactions. Both open a test checkout at `#/checkout/shop/<id>` or `#/checkout/pay/new`
(`amount=` sets the starting amount). No real money moves and nothing leaves the browser.

| Card | Result |
|---|---|
| 4242 4242 4242 4242, 5555 5555 5555 4444, 3782 822463 10005 | Succeeds |
| 4000 0000 0000 0002 | Declined |
| 4000 0000 0000 9995 | Not enough money |
| 4000 0025 0000 3155 | Bank check: a dialog with Complete (`#btn-3ds-ok`) and Fail (`#btn-3ds-fail`) |

Any expiry in the future, any 3 or 4 digit CVC and a 5 digit ZIP. A paid checkout adds a Shop order (status
Paid) or a Pay transaction, sends a `create` event, and mails a receipt to the email typed on the form.
Every attempt sends a `message` event with the result. Hooks: `co-email`, `co-name`, `co-card`, `co-exp`,
`co-cvc`, `co-zip`, `btn-pay`, `co-error`, `co-done`, `co-wallet`, `co-fill-0` to `co-fill-3`.

## Settings page and /play/
`#/panel` is a settings page that builds an address from checkboxes and lists, with buttons to copy or open
it, and buttons to reset the apps, clear the Office, clear accounts, or clear everything for the current
customer. The gear next to The Office heading opens it. `/play/` turns on the Office, checkout and the
Settings button, for trying things by hand; the plain address stays exactly as it was.

### Release 2
| App | Change |
|---|---|
| Pipeline CRM | rename "+ New deal" to "+ Add deal" |
| People HR | darker accent color |
| Pipeline CRM | move the Email column to second place on contacts |
| Task Board | rename the Tasks link id from `nav-tasks` to `nav-todo` |
| Help Desk | remove the Help articles link |

Release 3: "+ Add deal" becomes "+ Create deal", Shop Stand's Total column becomes Order total, Ledger Books loses its fourth dashboard tile, Help Desk's Tickets becomes Requests, and Flow Automator is renamed Flow Studio.

Add release 4 by adding `4:{...}` to `releases.js`. Releases build on each other: `v=3` includes release 2.

### Release addresses
- `/` is always release 1 unless the address says otherwise.
- `/r/2/` is release 2, `/r/3/` release 3, and so on. Each stays the same forever.
- `/latest/` is the most recently published GitHub release. Publishing release `v2` (or `v2.0.0`) on
  this repo runs `.github/workflows/release.yml`, which points `/latest/` at release 2 and pushes to `main`.
- Settings in the address still win: `/latest/?v=1` is release 1.
- After adding a release to `releases.js`, run `node tools/paths.js` to write its `/r/N/` page.

## Arcade Security (the lock)

The yellow lock at the top right of every screen opens **Arcade Security**. Pick a security option and it takes effect at once:

- The home page always stays open. Each app asks you to sign in with its own name and color, and signing in lands you in the app you asked for.
- The test sign-in is shown in the menu and on each sign-in page: `alex@example.com`, password `arcade` (or `Sample1234`). Any code is shown there too.
- Untick **Enforce security** to keep the screens but let any entry through.

The choice is remembered in this browser. Set from inside an app (or with `?security=` on that app's address), it locks that app only, until it is set back to None or `security=0`. Set from the home page, it applies to every app without its own setting. `?security=` in the address wins, `enforce=0` turns enforcing off, and `lock=0` hides the lock.

## Shared state
`shared=1` (with `server=1`) keeps the apps, the Office and the accounts on the server instead of in one
browser, so separate browsers, a person and an agent, or several agents see the same records and the same
inbox. Changes reach the other browsers within about two seconds. Each `tenant` has its own shared copy.

- Signing in stays per browser, so two people can be signed in as different users.
- Joining replaces that browser's own saved copy with the shared one. Leave `shared=1` off to go back.
- The last save wins: two people editing the same list at the same moment can overwrite each other.
- The server keeps everything in memory and forgets it when it stops.
- `GET /api/store?tenant=N&since=V` lists changes, `POST /api/store?tenant=N` with `{set: [{k, v}]}` saves
  them (`v: null` removes), and `DELETE /api/store?tenant=N` clears a customer's shared copy.

## Server
`npm start` (or `docker build -t arcade . && docker run -p 8787:8787 arcade`), then open
http://localhost:8787/?server=1. It holds events in memory and forgets them when it stops.

- `GET /api/counts?tenant=3&app=crm`: totals by action, by tenant, app and entity.
- `GET /api/events?tenant=3&since=10`: every event, with the saved record.
- `DELETE /api/events?tenant=3`: clears one tenant's events, or all of them without `tenant`.
- `POST /api/mail?tenant=3` with JSON `{"to": "pat@acme.test", "from": "Acme <hello@acme.test>", "subject": "...", "text": "...", "html": "..."}`
  delivers an email to that person's Office inbox. `to` may be a list. Send `text`, `html` or both (up to 512 KB).
  Answers `201 {"ok": true, "ids": [7]}`. Pages opened with `?server=1&tenant=3` pick it up within 2 seconds.
  Links in text open in a new tab; HTML shows in a sandboxed frame where links open in a new tab and scripts don't run.
- `GET /api/mail?tenant=3&to=pat@acme.test&since=6`: delivered mail, newest last. `DELETE /api/mail?tenant=3` clears it.
- `GET /api/health`

## Checks
`npm test` runs `test/check.js` and `test/security.js` in Chromium (Playwright). It compares all 212 default screens with the
original site in `test/fixtures/v1`, checks every hook, and checks each setting above.

## Files
- `public/`     everything the site serves.
- `public/index.html`  page shell. Loads fonts, `style.css`, `apps.js`, `releases.js`, the feature files, then `arcade.js`.
- `public/latest/`, `public/r/N/`  release pages, written by `tools/paths.js`.
- `releases.js` the deliberate changes behind `v=2` and later.
- `office.js`   the Office: Mail, Phone, Wallet, Calendar, Files and banners.
- `security.js` sign-in, security levels, sign-up, password reset, invites and roles.
- `checkout.js` test checkout for Shop Stand and Pay Gateway.
- `panel.js`    the settings page.
- `suite.js`    The Office row of tiles in the lobby.
- `sync.js`     shared state between browsers (`shared=1`).
- `logo.js`     holds one line, the lobby logo's name (`'rocket'` or `'dino'`, or any file name in `public/avatars/`). Change it and push to swap the logo.
- `avatars.js`  puts that logo from `public/avatars/` in the lobby headline (`tools/avatars.js` draws them).
- `annoy.js`    cookie banner, tour, slow screens, failing saves, iframe, shadow DOM, form extras, sensitive data.
- `server.js`   optional server: serves the site and counts events.
- `apps.js`     all data: name pools, then one config object per app (entities, columns, dashboard, visual panel).
- `arcade.js`   the engine: router, seeded fake data, tables, boards, side panel, visual preview, reset.
- `style.css`   all styles.

## Deploy notes
- No build step. No server config needed: routing uses the URL hash (`#/ads/creatives/3`), so every
  screen has its own address and a plain static host serves it.
- Fonts (Bungee, Caveat, DM Sans, Playfair Display) load from fonts.googleapis.com / fonts.gstatic.com.
  Allow them in any CSP, or self-host them. Without them the page still works with fallback fonts.
- Edits are stored in the visitor's browser (localStorage, keys start with `arcade:`).
  "Reset demo data" clears one app, "Reset all apps" (lobby) clears all. Nothing leaves the browser.
- Fake data is seeded, so every visitor sees the same starting data.

## Adding your own script
- `index.html` has a comment marking where to paste a script, such as a guide or recorder. One tag covers every app.
- Stable element IDs for scripts. They change only as a deliberate change in a release:
  - lobby cards `card-<app>`, buttons `btn-reset-all`
  - app: `btn-back`, `btn-reset-app`, `nav-dashboard`, `nav-<entity>`
  - list: `search-<entity>`, `btn-new-<entity>`, `tbl-<entity>` / `board-<entity>`, rows `data-row-id`
  - side panel: `drawer`, `record-form`, fields `f-<column>`, `btn-save`, `btn-cancel`, `btn-delete`
  - visual preview: `vis-prev`
  - sign-in (with `signin=1`): `signin-email`, `signin-password`, `btn-signin`, `btn-signout`
- The page is re-rendered on every navigation, so attach to elements by selector when you need them, not once at load.

## Adding or changing things
- App ids: crm, erp, hr, pm, chat, mail, ads, books, shop, help, bi, sec, cms, site, vault, learn, pay, dev, care, freight, prop, flow.
- Add a column: add `['key','Label','type',arg]` to an entity in `apps.js`.
  Types: person, company, email, text (arg = pool name), money, int, pct, date, pick, code, color, font, art.
  Add `{hide:1}` as a fifth item to keep a column in the side panel but out of the table.
- Visual panel: give an entity `visual:{head,body,font,bg,art,shape}` (or `shapeBy` + `shapes` to pick the
  shape from a column). Shapes are listed in `SHAPES` in `arcade.js`.
- Brand names and logos are generic on purpose. Keep them that way.
- Lobby cards for apps with a visual panel show a small photo icon at bottom left, same height as the PLAY pill (24px, 5:4 rounded square).

## Ideas for contributors
Arcade is free and runs without paid services. Features that need a paid account or an always-on server
are welcome on your own branch or fork:

- Real Stripe test mode: a checkout that calls Stripe's test API with your own test key.
- A real inbox: an email address that outside services can send to, delivered into the Office.
- Hosted shared state, so `shared=1` works without running your own server.

---

<p align="center">Made by <a href="https://www.jeremyconescu.com">Jeremy Conescu</a></p>
