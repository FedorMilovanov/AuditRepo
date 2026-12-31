# Product route census and directly observed public surfaces

**Source snapshot:** `FedorMilovanov/gb-is-my-strength` `b3b054c3126a1f15f3a4107764127584c44932c0` (`main`, 2026-12-01 check). **Live text retrieval:** 2026-12-01 UTC. The live deployment was not cryptographically or operationally bound to this source SHA.

## Census and method

`route-census.csv` combines ownership, route profile, route-search policy, sitemap, Pagefind/search-manifest and RSS information for **115 unique route strings**. Product source was inspected at the anchor using the repo files; live URLs were sampled with `fetch_page`. The `surface_classification` and `direct_live_page_observed` fields are deliberately per route. A route not opened in the browser-like fetch is not promoted to `PUBLIC` merely because it is listed in policy.

| Product/source class | Count | What it means |
|---|---:|---|
| `production-dist` ownership | 113 | Product ownership records classify these routes as production-dist; this is not a fresh build/deploy witness. |
| `copy-as-built-asset` | 1 | `/_app/` is copied as a build asset, not a normal Astro route-policy entry. |
| `profile-only` / profile says `build-only` | 1 | `/dev/astro-test/`; declared source file is absent at the Product anchor and no live response was obtained. Exposure state remains unresolved. |
| Index + sitemap + Pagefind + search-manifest `include` | 104 | Source policy/list inclusion. Not a route-by-route HTTP or access-control test. |
| Same policies `noindex` / `exclude` | 9 | Listing/search exclusion only; does not mean private or inaccessible. |
| Rows with no applicable policy | 2 | `/_app/` and `/dev/astro-test/`. |
| RSS `include` / `exclude` / no policy | 82 / 31 / 2 | Separate feed policy; not a count of all public URLs. |

Direct observation classification totals: **10** directly retrieved indexable pages; **94** policy-indexable pages not individually live-checked; **8** directly retrieved explanatory map shells whose map content is held; **1** directly retrieved personal/noindex interface; **1** directly retrieved copy-as-built-asset app surface; and **1** profile-only route with unresolved exposure. The `yes` flag totals 20 route responses across the first, third, fourth and fifth classes; the other 95 rows were not directly observed.

## Directly retrieved indexable pages (10)

`/biografii/`; `/articles/dzhon-gill-chast-3-nasledie/`; `/articles/dzhon-gill-chast-4-ekzeget/`; `/articles/steven-lawson-samoobman-i-publichnyy-golos/`; `/baptisty-rossii/podpolnaya-pechat/`; `/baptisty-rossii/spravochnik/`; `/baptisty-rossii/vsehib-1944/`; `/karty/`; `/karty/avraam/`; `/karty/ishod/`.

These were individual text-page fetches. They do not stand in for the remaining 94 indexable-by-policy routes, browser runtime checks, a deployment SHA, or a full accessibility/authentication review.

## Map hub and route-level surfaces

- Live [`/karty/`](https://gospod-bog.ru/karty/) displays an aggregate: **1 open, 9 on audit, 0 drafts on the showcase**. The hub is not a complete access registry.
- [`/karty/avraam/`](https://gospod-bog.ru/karty/avraam/) is the hub’s featured/open route. Product `karty/avraam/route.json` says `publication.status=ready`, indexable/sitemap/pagefind true, `hub=featured`.
- [`/karty/ishod/`](https://gospod-bog.ru/karty/ishod/) was directly retrieved and returned an interactive-map document with map text, places, controls and route content. Product `karty/ishod/route.json` says `status=ready`, `indexable=true`, `sitemap=true`, `pagefind=true`, but `hub=withheld`. The live sitemap contains `/karty/ishod/`; the hub does not count it as an open showcase card. This is a **publication-surface alignment question**; it is not proof of privacy, not proof that an owner intentionally withheld the live route, and not a full interaction/runtime test.
- Eight public URLs return a clear holding/explanation shell rather than the interactive map: [`early-church`](https://gospod-bog.ru/karty/early-church/), [`maccabim`](https://gospod-bog.ru/karty/maccabim/), [`melachim`](https://gospod-bog.ru/karty/melachim/), [`pavel`](https://gospod-bog.ru/karty/pavel/), [`revelation`](https://gospod-bog.ru/karty/revelation/), [`shoftim`](https://gospod-bog.ru/karty/shoftim/), [`shvatim`](https://gospod-bog.ru/karty/shvatim/), [`yeshua`](https://gospod-bog.ru/karty/yeshua/). Each says the map is temporarily not shown and will return after visual refinement/owner review. At Product SHA these routes are temporary-placeholder/noindex and excluded from sitemap/search. The public shell is available; the map content’s publication state is not inferred beyond that statement.

## Other notable surfaces

- [`/izbrannoe/`](https://gospod-bog.ru/izbrannoe/) returned a text page for a personal/favorites interface. Product marks it `noindex` and excludes it from sitemap/search/feed. A retrievable shell plus `noindex` is not evidence that every underlying favorite or user record is public; it also is not access-control proof.
- [`/konfessii/russkij-baptizm/_app/`](https://gospod-bog.ru/konfessii/russkij-baptizm/_app/) returned a textual application surface. Product ownership class is `copy-as-built-asset`; there is no ordinary route-policy entry. This one observed response does not prove exact build identity or all app behavior.
- `/dev/astro-test/` is labelled profile-only/build-only at the source anchor; `src/pages/dev/astro-test/index.astro` is absent there. The route was not successfully opened live. Its absence from sitemap or source tree does not prove that a stale deployment, rewrite or other edge surface cannot serve it. Keep `HOLD_PROFILE_ONLY`.
- The live [`sitemap.xml`](https://gospod-bog.ru/sitemap.xml) is an inventory/listing witness. `robots.txt` and sitemap inclusion/exclusion do not implement or prove authorization. `sitemap-index.xml` did not open in this pass.

## Observation boundary

“Directly retrieved” means the page text was returned by the page-fetch tool on the check date, not that a browser exercised JavaScript, keyboard/mouse behavior, cookies, roles, network headers or runtime error paths. A page’s body can be public while data behind its controls remains user-scoped; conversely, `noindex` or absence from the sitemap does not make a page private. Per-route distinctions and notes are in [`route-census.csv`](route-census.csv).