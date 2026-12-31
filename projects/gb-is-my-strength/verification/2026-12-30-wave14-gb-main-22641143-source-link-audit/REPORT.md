# Wave 14 — `gb-is-my-strength` `main@22641143` Source Link Audit Reproducer

- **Product repo:** `FedorMilovanov/gb-is-my-strength`
- **Verified Product `main` SHA:** `226411435dc5343749f000c1eb2e98833df13a8f`
- **CI workflow / failing run:** `.github/workflows/source-links.yml` (`Source Link Audit`, run [`52635047477`](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/52635047477), `conclusion: failure`)
- **Reproducer & machine evidence:** `audit_wave14_gb_source_links.mjs` -> `evidence/wave14-gb-source-links.json`

## Summary

On exact Product `main@22641143`, `Source Link Audit` fails on push to `main` with **4 hard-error URLs** present in published article sources and registries:

| Failure | Failing URL | Source location on `22641143` |
|---|---|---|
| `HTTP 404` | `https://www.biblegateway.com/resources/reformation-study-bible/Col.1.23` | `src/content/articles/otstuplenie-ot-very-iuda-evreyam-6.mdx:327` |
| `HTTP 404` | `https://lilys.ai/en/notes/913688` | `src/components/article-pilots/lawson/sourceRegistry.ts:190` (`LAW-19`) |
| `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | `https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ammian/22%2A.html` | `src/content/articles/otreklis-ot-hrista-istoriya-cerkvi.mdx:284` |
| `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | `https://penelope.uchicago.edu/josephus/ant-4.html` | `src/components/article-pilots/kod-da-vinchi/KodDaVinchiSectionSummaryTitleAuto.astro:46` & `src/content/articles/kod-da-vinchi.mdx:308` |

In `scripts/source-link-audit.js:316`, `classifyTransportError()` classifies `UNABLE_TO_VERIFY_LEAF_SIGNATURE` as `'hard'`, and lines `369-373` classify confirmed `HTTP 404/410` as `'hard'`. None of the prior active `MASTER_BUG_MATRIX.md` rows covered these four broken external source links on `main@22641143`.

## Matrix disposition

- **Exact-source corroboration (no duplicate row / no arithmetic change):** corroborates existing canonical row `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN` (`44` direct defects, `68` active units) with exact `src/` file:line mappings on `22641143`.
