# Ancilient Technologies website

Static multi-page site (Group + Night Glass style) with a lead form backed by a Zoho Catalyst function.

## Structure
```
catalyst.json              Catalyst project config (client + functions)
client/                    Static site: deploy as Catalyst Web Client Hosting
  client-package.json
  index.html, about.html, portfolio.html, qhopp.html, brunchy.html, hoverx.html,
  team.html, careers.html, newsroom.html, contact.html, privacy.html
  css/site.css             All styles
  js/site.js               Header, mobile menu, scroll reveals, lead form submit
  assets/logos/            Transparent logos (*-light = for dark backgrounds)
  images/                  Put real photos here (see below)
functions/leads/           Advanced I/O function (Node + Express): POST /server/leads/lead
```

## Deploy on Zoho Catalyst
1. Install the CLI: `npm install -g zcatalyst-cli`, then `catalyst login`.
2. In the Catalyst console create a project, then in **Data Store** create a table `Leads` with Var Char/Text columns:
   `Name, Email, Organisation, Topic, RoutedTo, Message, SourcePage`.
   `RoutedTo` records which inbox owns the lead (connect@, ceo@, careers@, customer.care@ at ancilient.in).
3. From this folder run `catalyst init` (choose the existing project; keep the existing `client` and `functions/leads` when asked), or simply link it with `catalyst project:use`.
4. `cd functions/leads && npm install && cd ../..`
5. `catalyst serve` to test locally, then `catalyst deploy`.
6. The form in `contact.html` posts JSON to `/server/leads/lead`. If the function name changes, update the form's `action`.
   Optional: add an email notification (Catalyst Mail) or a Zoho CRM push inside `functions/leads/index.js`.

Check the current Catalyst docs for the Node stack name in `functions/leads/catalyst-config.json` (set to `node20`).

## Before launch: replace placeholders
- **Photos**: add `images/hero.jpg`, `images/team.jpg`, `images/hoverx.jpg`, `images/leader-1.jpg` … `leader-4.jpg`.
  Then remove the `data-label="…"` attribute from that element (it shows the grey hint text).
- Search the HTML for `[` to find text placeholders: `[Name]`, `[Role]`, `[Date]`, `[Announcement headline]`, `[Address]`, job listings.
- Emails (ancilient.in): connect@ general, ceo@ clients/investors/major deals, coo@ HR and client deals, careers@ jobs and internships, customer.care@ support, admin@ administration.
- "2 markets: India and the UAE" on the home page: confirm.
- `privacy.html` is placeholder text: get it reviewed.
- Hospital pilot is not named publicly on purpose.

## Editing
Pages were generated from one template so header/footer stay consistent. Edit the HTML files directly, or keep using the generator (`tools/build.py client`) and re-run it.

## 3D layer
- `client/js/office3d.js`: the home page's scroll-driven 3D office (Three.js, built from primitives and canvas textures, no model files).
  Camera shots are in the `SHOTS` array (scroll progress → camera position → look-at). Text chapters use `data-range="start,end"` in `index.html`.
- `client/js/scene3d.js`: loads the office, 3D contour rings on inner page headers, card tilt, and scroll parallax.
- `client/js/vendor/`: Three.js r170 served locally (MIT licence), so the site needs no CDN.
- Falls back to a normal stacked layout without WebGL; respects "reduce motion". Optional: add `client/images/office.jpg` as the no-WebGL backdrop.

### 3D assets and credits
The home office uses CC0 textures, an HDRI and furniture models from Poly Haven (polyhaven.com), stored in `client/assets/3d/`. Three.js r170 (MIT) and its loaders are vendored in `client/js/vendor/`. No CDN is needed.
