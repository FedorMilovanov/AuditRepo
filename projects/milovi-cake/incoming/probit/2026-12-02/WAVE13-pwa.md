# PROBIT — Milovi Cake, wave 13: the PWA layer is honest down to the byte; one label is stale

Anchor `Milovi_Cake@025b9b24` (= live). Evidence: `pwa-census.json`. Static census + WebP/PNG header reads.

### Anchor and evidence

- **Title:** Every icon and screenshot in `manifest.json` matches its real pixel size, both shortcuts resolve, and all 16 versioned precache entries agree with what the pages request — the only drift is the cache name, which still says `r192`
- Source commit: `025b9b24`, `manifest.json`, `sw.js`
- Evidence: `pwa-census.json`
- Actual: icons 192/384/512 + one `maskable` 512, all exact; screenshots declared `1440x960` and `768x512`, both exact (VP8 headers read directly); shortcuts `/#catalog` and `/call/` both resolve; `PRECACHE` 24 entries, 16 versioned, **0** version mismatches; `CACHE_NAME = milovi-cake-v2026.11.16-r192`
- Expected: same, with a cache namespace that names the release it belongs to
- Root cause: the cache name is bumped by hand less often than the assets it names
- Source file: `sw.js`
- Limitations of this method: no offline run, no Lighthouse PWA audit; the claim stops at asset identity and precache/version agreement

## 1. What is verified, and why it is worth saying out loud

Most manifests lie about their icons. This one does not — I decoded the PNG IHDR and the WebP VP8/VP8L
headers rather than trusting the `sizes` strings:

| asset | declared | actual |
|---|---|---|
| `/icon-192.png` | 192×192 | 192×192 |
| `/icon-384.png` | 384×384 | 384×384 |
| `/icon-512.png` | 512×512 | 512×512 |
| `/icon-maskable.png` | 512×512, `purpose: maskable` | 512×512 |
| `/img/head.webp` (screenshot, wide) | 1440×960 | 1440×960 |
| `/img/head_mobile.webp` (screenshot, narrow) | 768×512 | 768×512 |

A `maskable` icon exists at all — the most commonly forgotten icon variant, and the one that decides
whether an installed shortcut looks broken on Android.

Shortcuts resolve, including `/#catalog`, which presupposes an anchor with that id on `/`.

## 2. The precache agreement

`PRECACHE` holds 24 entries, 16 of them versioned (`?v=`). I compared each against the version every
HTML page actually requests: **0 mismatches**. That is the invariant that matters — a service worker
that precaches `style.css?v=…r33` while the page asks for `…r34` will serve a mixed build offline, and
this site does not do that.

One apparent oddity I checked and am **not** reporting as a defect: the list contains
`/js/main.js?v=20261128r02` and `/js/gallery/data.js?v=20261120r03` although no HTML requests those
exact strings (the pages use a relative `js/main.js?v=…`, and the gallery imports `data.js` from JS).
For a service worker that is correct behaviour — it warms the cache by absolute URL — and it is written
down here so nobody re-derives a false positive from it.

## 3. The one stale label

```
CACHE_NAME = 'milovi-cake-v2026.11.16-r192'
```

Every asset it precaches is stamped `20261120`–`20261128`, i.e. twelve to fifteen builds later than the
name suggests. The name is only a key, so nothing breaks; but it is the single string in the PWA layer
that no longer describes the release, and it is the string a human reads when debugging an offline
report.

**Fix:** derive the cache name from the newest `?v=` in `PRECACHE` (one `Math.max` over the parsed
versions) instead of typing it. Then it cannot go stale.

## 4. Boundaries

- The `Позвонить` shortcut points at `/call/`, which wave 17 showed is `noindex,nofollow` and
  unreachable from the site. The shortcut resolves, so it is not a new defect — it is one more reason
  the `/call/` decision in wave 17 should be taken rather than deferred.
- No install/audit claim: I did not run Lighthouse or an offline session.
