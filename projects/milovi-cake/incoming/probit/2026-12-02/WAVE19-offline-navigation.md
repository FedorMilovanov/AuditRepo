# WAVE19 — Offline, every uncached page silently becomes the homepage

**Verdict: two new defects, both in the offline path.** Wave 18 could not run offline at all and said
so. This wave made it run. The result is not a missing feature — it is a **content substitution**: ask
for `/dostavka-i-oplata/` with no network and the site serves the *homepage document* at that URL, with
the homepage's title and `<h1>`, and no indication anything went wrong.

Anchor `Milovi_Cake@025b9b24`. Census `offline-census.json`, screenshot
`17-offline-fallback-home-390.png`.

---

## 0. How this became testable

Wave 18 recorded *"no offline run"* as a boundary because the sandbox mirror was plain `http` on a
hostname: `window.isSecureContext` was `false`, `navigator.serviceWorker` was `undefined`, and there was
no cache to inspect.

Two attempts failed — `--unsafely-treat-insecure-origin-as-secure=http://milovicake.ru` did not take,
and mapping the hostname to localhost still left an insecure context. The working approach was to serve
the clone on **`http://localhost:8099`**, which is a secure context by definition. The service worker
then registered for real:

```
active: true, state: 'activated', cache: milovi-cake-v2026.11.16-r192 → 24 entries
```

Wave 18's precache work is therefore confirmed at runtime, not just by reading `sw.js`.

## 1. Defect — the homepage is served under another page's URL

`sw.js`, fetch handler, HTML branch:

```js
.catch(() => caches.match(req).then((m) => m || caches.match('/')))
```

On any navigation failure with nothing cached for that path, it returns **the cached `/` document** as
the response to the requested URL. Measured offline, 2 of 2 uncached routes:

| requested | URL bar shows | title served | `<h1>` served |
|---|---|---|---|
| `/dostavka-i-oplata/` | `/dostavka-i-oplata/` | *Milovi Cake — Торты и десерты на заказ в Санкт-Петербурге* | *Milovi Cake — частный кондитер в СПб* |
| `/prigorody/gatchina/` | `/prigorody/gatchina/` | same | same |

The document on screen belongs to a different page than the address says. No offline banner, no
`noindex`, nothing that tells the customer the delivery terms they think they are reading are actually
the homepage.

**Second-order effect:** because the substituted document is the image-heavy homepage, it then requests
35 images that also aren't cached — so the fallback drags 34 failures into a route that on its own
would only miss 2. Defect 1 amplifies defect 2.

**Correct behaviour:** serve an explicit offline document (`/offline/`, `noindex`, with a retry), never
a different page's body under the requested URL. The three-line fix is to replace `caches.match('/')`
with a match against a dedicated `OFFLINE_URL` that is added to `PRECACHE`.

## 2. Defect — the offline homepage is missing 64 % of its images

| surface | images | broken | % |
|---|---|---|---|
| `/` offline | 53 | **34** | **64 %** |
| uncached route offline | 13 | 2 | 15 % |

`PRECACHE` holds **24 entries and only 5 images**: `head_mobile.avif`, `head_desktop.avif`,
`head_mobile.webp`, `head_desktop.webp`, `favicon.svg`. Confirmed misses on the homepage include
`hero-poster-cake.webp?v=20261116r22` and `viktoria-480.avif`; the screenshot shows the broken-image
glyph in the hero on first paint.

A caveat on my own numbers: my **first** offline pass reported `imgsBroken: 0` for the homepage. That
probe was wrong — it ran before the page had settled — and I discarded it. The 34/53 figure comes from
the same run that produced the screenshot, and I re-measured rather than keeping the comfortable number.

## 3. Fix, in order of value

1. **Stop substituting pages.** Add an `OFFLINE_URL` to `PRECACHE` and change the catch to
   `caches.match(req).then(m => m || caches.match(OFFLINE_URL))`. This is the defect; the rest is polish.
2. **Precache the homepage hero** (`hero-poster-cake.webp`) and the founder portrait
   (`viktoria-480.avif`) — two files that remove the two most visible holes and most of the "wall of
   broken images" impression.
3. **Make the offline page honest**: say the connection is gone, offer a retry and a `tel:`/`wa.me`
   contact path. The shop's whole business is a conversation, and offline currently offers no route to it.

## 4. What I checked and am *not* reporting

- **The 404 page is clean.** `h1` «Страница не найдена», 46 words, 11 links including home,
  `noindex, follow`, its own styling, 14 focusable controls, no dependency on the app shell. First 404
  audit in this intake, and nothing to report — noted so it is not re-chased.
- **`llms.txt` flavour list.** It names 6 of the 12 biscuit fills and omits 6. I built the finding and
  then dropped it: every name it uses is **exact** (not paraphrased), the file is explicitly guidance
  with a hedge that variants are confirmed at order time, and the site's own FAQ JSON-LD uses an open
  list — so there is no canonical enumeration for it to contradict. A shorter honest list is not a
  defect. (I also briefly believed it omitted «Микс ягод»; it does not — that was my own bad grep.)
- **Ratings 4.8 / 4.7** — wave 4 already: claims-only on 12 pages, no `aggregateRating` anywhere.
- **Reflow at 320 px** — wave 3 already: 252 states, 320→1920, 0 horizontal overflow.

## 5. Boundaries

- Served from `localhost:8099` by a purpose-built Node static server. MIME types and cache headers are
  mine, not GitHub Pages'; the `sw.js` under test is the shipped file, unmodified.
- One offline session per route. No cache eviction, quota exhaustion or mid-session SW update tested.
- No live re-read — `milovicake.ru` is still unreachable from here, so the *deployed* cache state may
  differ from this clone even though the logic cannot.
- Defect 1 reproduced on 2 of 2 uncached routes; defect 2 on the homepage, which is one of only two
  precached page routes (`/` and `/gallery/`).
