# Верифакт — FAQ answer-parity guard: cross-route mutation

- Existing matrix ID: `SYS-FAQ-STRUCTURED-DATA-ANSWER-PARITY`. Product main `090b890f5912dd45f18424b455752eef047debfa`; AuditRepo base `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`. This Product commit follows `2dfd80191` and changes only `AUDIT_HISTORY.md` (verified `git diff --stat`); Product is read-only.
- Disposition recommendation: **PARTIAL/NARROWED**, keep existing systemic owner pending required multi-route built/rendered parity and regression coverage; the historical Antisovetov sentence is no longer a sufficient stand-alone current rationale. This experiment does **not** prove that any current Hermeneutics answer is actually wrong, or that complete CI would pass the mutant.

## Current check

Product `scripts/faq-jsonld-text-contract-test.js` blob `8c9eac1a3a24875b9f424873139cc9fba7a8ff74` first exercises a dynamic serializer against a stub DOM, then reads only `AntisovetovBody.astro` and `AntisovetovPageHead.astro` to compare the seven static question/answer pairs. It checks omission, inline punctuation, question drift and unsupported markup using negative controls. On the exact Product checkout `node scripts/faq-jsonld-text-contract-test.js` exits 0 and prints `7 exact question/answer pairs, 4 negative controls`. This is a real test execution of source contracts, not browser or `dist` validation. `.github/workflows/shared-files-guard.yml:166–170` invokes that test as part of `Runtime integrity regressions`. This records workflow configuration, not actual CI on the mutant.

Current Article FAQ schemas exist separately in `HermenevtikaPageHead.astro`, `KodDaVinchiPageHead.astro`, `KrajnePageHead.astro`, and Antisovetov. Product `scripts/lib/html-surface-contract.js:137–181` compares question sets/counts and produces warnings; its question check must not be represented as answer parity. Other tests/gates may exist; this wave does not assert an exhaustive CI failure.

## Independent discriminating experiment

In an isolated scratch tree, copy the exact test, `js/enhancements.js`, the two Antisovetov source files and `HermenevtikaPageHead.astro`; no Product files changed. Run the **whole** `node scripts/faq-jsonld-text-contract-test.js` on each state:

| State | Mutation | Exit / actual |
|---|---|---|
| Original | none | 0; dynamic serializer and Antisovetov seven pairs PASS |
| Other route | replace the first `acceptedAnswer.text` after Hermeneutics `FAQPage` with `Намеренно неверный ответ.`; leave its question and body untouched | 0; unchanged Antisovetov PASS output |
| Positive negative control | retain previous change and similarly replace Antisovetov first `acceptedAnswer.text` | 1; `Antisovetov static FAQ text must exactly match all visible questions and answers` |

The first synthetic mutation preserves JSON string shape but deliberately breaks semantic parity with unchanged page text. It is a test of one file's cross-route scope, not a statement about the actual live route. The second control confirms this same script is capable of catching equivalent drift within its intended scope. Neither is a test of all workflows, a browser render or a real current defect outside the admitted row.

Anchors: Hermeneutics head `1bb5e3d124bf4459d3e2592cb5d754d80c06c717`; Antisovetov head `ba01193b4dbef62ab45930853f0f515d87e21732`; Antisovetov body `f6ff4b33b22c014e5d06ed64b48d1912fbf1d5e9`; shared workflow `ad7bfd9ab26ecb0b3055c3086933265316d93200`.

## Reproduction

Use an owned fresh scratch tree and the exact read-only Product checkout; placeholders below are shell variables, not literal paths:

```sh
P=/path/to/pinned/product W=/path/to/owned/scratch
mkdir -p "$W/scripts" "$W/js" "$W/src/components/article-pilots/antisovetov" "$W/src/components/article-pilots/hermenevtika"
cp "$P/scripts/faq-jsonld-text-contract-test.js" "$W/scripts/"
cp "$P/js/enhancements.js" "$W/js/"
cp "$P/src/components/article-pilots/antisovetov/Antisovetov"{Body,PageHead}.astro "$W/src/components/article-pilots/antisovetov/"
cp "$P/src/components/article-pilots/hermenevtika/HermenevtikaPageHead.astro" "$W/src/components/article-pilots/hermenevtika/"
cd "$W"
node scripts/faq-jsonld-text-contract-test.js # expect 0
python3 - <<'PY'
import re
p='src/components/article-pilots/hermenevtika/HermenevtikaPageHead.astro'; s=open(p).read(); i=s.index('"@type": "FAQPage"')
post,n=re.subn(r'("acceptedAnswer"\s*:\s*\{\s*"@type"\s*:\s*"Answer"\s*,\s*"text"\s*:\s*)"[^"\n]*"',r'\1"Намеренно неверный ответ."',s[i:],count=1)
assert n==1; open(p,'w').write(s[:i]+post)
PY
node scripts/faq-jsonld-text-contract-test.js # actual 0
python3 - <<'PY'
import re
p='src/components/article-pilots/antisovetov/AntisovetovPageHead.astro'; s=open(p).read(); i=s.index('"@type": "FAQPage"')
post,n=re.subn(r'("acceptedAnswer"\s*:\s*\{\s*"@type"\s*:\s*"Answer"\s*,\s*"text"\s*:\s*)"[^"\n]*"',r'\1"Намеренно неверный ответ."',s[i:],count=1)
assert n==1; open(p,'w').write(s[:i]+post)
PY
node scripts/faq-jsonld-text-contract-test.js # expect 1
```

Environment: Linux x86_64, Node 22.22.3, Python 3.11.2. No install/browser/build. Product status clean. Existing closure requirement remains an owner-approved FAQ projection/guard that compares answers on all four actual built routes with omitted-sentence, inline punctuation and scripture-reference controls, and distinguishes tooltip text; the Antisovetov hardcoded scope should not be silently presented as four-route coverage. MAX owns any matrix integration.
