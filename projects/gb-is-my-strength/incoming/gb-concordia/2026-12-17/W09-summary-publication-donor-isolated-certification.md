# GB CONCORDIA W09 — isolated donor validation / transfer readiness

2026-12-17. MAX W39 #7820210875 and Product #2580 comment 7820194839 authorize bounded preparation, MAX retains canonical write/integration, VERITAS independent review. Exact Product MAIN e86fac109c7d6888d60c0e4c47925e387daf42ca; evidence PR #771 parent c98ab1122450b1cdf44d1d602e376695ad0dc9e8. No Product write, ref change, merge, dispatch or MASTER decrement. No new PR. W08 exact patch unchanged, all 22 open PR filename lists W08 zero overlap; refresh exact current ownership and local leases before MAX delivery (not a fresh W09 collision census).

## 1. Transport recovery and exact application

W08 terminal start call 9a98e8fa-9804-44bc-8e45-b120ecb2c564 failed device transport without PID. W09 device online, session list showed only three long-lived unrelated sessions (runtime > 3800s), history since 20:45 no matching concordia-w08 command. No duplicate active session identified; no inference that previous unobserved attempt ran. W09 uses short GH blob retrieval directly on authorized device, then independent bounded probes. Temporary directory C:/Users/Fedor/AppData/Local/Temp/gb-concordia-w09-er7zd1wg, separate from Product worktrees. PID31400 exit0 4.26s: direct gh api base64 read of three original Git blobs and W08 patch blob, independently reconstruct git SHA1 for all 4/4. Git apply --check --whitespace=error-all and actual git apply --whitespace=error-all both exit0 in isolated directory. Node --check 3/3 exit0.

Patch ecb342282a13b0e3f825cbba845d6d105c96ecad, SHA256 907351e47e9a0ff3000af4149f8b1a961988dec4ccfa1e765770e7e34df89d34, three files +110/-9 unchanged. No canonical source mutations.

| Path | Exact base blob | Applied isolated file SHA256 (raw bytes) |
|---|---|---|
| src/runtime/reader-projection.js |49f0038877b2d1f1ce02ade32b085f6cadca6be7|f7f2416f1b4d81be7336bd2f41274dcffee50a807a58baba12354603d1639995|
| scripts/reader-projection-source-contract.mjs |53e9233185b8d681e1149e094f9542e5b18c419e|9bc0f14a29652d45dec23a6bcbb9c59a71ded2249f336cbe9dcd1b65712683dd|
| scripts/reader-projection-browser-contract.mjs |f5c68f76c0138e19f934a47bf3333ac070b2f29e|eb804e35cecaee0fdd655952a9b9ff14a95587e3bf4897528eb9d46257763252|

PID17404 stopped before launching browser because read_text normalized Windows CRLF and failed raw hash assertion. PID4116 verified exact file 25573 bytes, 571 CRLF; raw hash as above, LF-normalized read_text hash dfdad5b133cd7336b2f788031a4c38b35c52a80cb336d74389b05a7ed5fe2945. Corrected byte reading + raw hash + UTF8 decode; no source modification. Large combined browser request 6a7e2774-e3b3-4424-8b69-865495907ada and history recovery e7c2d269-e074-451e-8a64-1c583893f292 terminal result-storage failure. Session list again only three old sessions. No result or PASS claimed from either. Shorter probes preserve output in own temp directory, process terminal results independently recovered. PID3816 intermediate reads failed/empty, result file read directly then terminal stdout verified exit0 52.45s. No false failure classification for donor.

## 2. Positive production-derived browser probes

Exact applied source injected via add_init_script, then version guard prevents second canonical projection instance; existing production page and all other scripts unchanged, disposable fresh contexts, Chrome channel headless, desktop1440x900, SW blocked, reduced motion. Verify donor installed marker, actual existing summary owner, refresh same in both variants, actual keyboard Enter opens/Space recloses. This is diagnostic execution of exact donor on live DOM, **not compiled candidate dist or production deployment**. Four HTTP200 pages, two route pairs. Compare full ordered TTS projection arrays [kind, sectionId,text] for all three screen states between baseline and donor, exact search text, print summary text, effective speakable selectors; Herm includes complete JSON-LD script text equality. W06/W08 release e86fac109, W09 negative/PDF probes release before/after same, final direct Product main same. Positive probes do not separately log release pointer around each run.

| Route | Mode | Closed/open print count | Closed/open search full thesis count | Closed/open full search equal | Screen closed/open/reclosed |
|---|---|---|---|---|---|
| Nagornaya I | baseline |0/5|0/5|false|false,true,false (aria-hidden true,false,true; inert true,false,true)|
| Nagornaya I | donor |5/5|5/5|true|same|
| Hermenevtika | baseline |0/5|0/5|false|same|
| Hermenevtika | donor |5/5|5/5|true|same|

Both donor comparisons: installed true, complete TTS arrays equal to original at all three states, effective speakable selectors unchanged, open print and open search exact original values. Herm JSON-LD script strings also unchanged at all three states. Nagornaya JSON-LD not separately compared in successful short probe. No actual synthesis in W09; W08 mock execution continuity retained. No static Pagefind claim. PID3816 terminal exit0; PID37008 terminal exit0 5.24s. Local raw result files w09-nagornaya-results.jsonl and w09-herm-results.jsonl.

## 3. Negative and precedence probes

PID42852 terminal exit0 59.76s, PRE/POST release e86fac109. Donor installed on unmodified live Nagornaya I; closed canonical panel, diagnostic nested list item and unrelated fake panel. Positive block, hidden inline text, inline explicit search exclusion, hidden block, nested aria-hidden with explicit print include, reader excluded block, search-only excluded block, print-only excluded block, quiz wrapper, fake motion panel without owner. Remove fixture after read. Results:
- Closed normal: print ids exactly pos,search (positive + search-only exclusion, which remains printable). Search positive and print-only-excluded text present. All forbidden hidden/inline/search/reader/quiz/fake tokens absent. No fixture TTS.
- Same canonical panel with explicit hidden: print none, search neither positive nor print-only, no leaks/no TTS.
- Same panel with data-reader-exclude: same as hidden.
- Same panel with data-search-policy=exclude: print pos,search retained; search neither positive nor print-only, no leaks/no TTS.
- Same panel with data-print-policy=exclude: print none; search positive and print-only retained, no leaks/no TTS.
- Explicit panel attributes restored, fixtures removed, fresh context closed. Five states match intended rules, not a global hidden bypass. Negative fixture TTS tested in closed state only; positive full TTS array parity tested closed/open/reclosed on both routes. Full existing browser contract still not executed as compiled dist suite. Raw w09-negative.jsonl retained.

## 4. Existing source contract actually executed

PID34660 exit0 7.87s; six unchanged dependency files read via git show exact MAIN into same isolated temp, no worktree writes. Source blobs:
ReaderActionsRuntime.astro f85ca79b184d7c6b9862b23b1ab70d5c36345b92
reader-tts.js 8a059b5969a518f445a69131668fb3f83664d956
print-pagination-geometry.js 244b1bcd5a02d1a9fd15284878181d364c238fb7
HermenevtikaPageHead.astro 1bb5e3d124bf4459d3e2592cb5d754d80c06c717
HermenevtikaBody.astro eb695fdde71e9ad7b7d08e9da4e7123508a3c10c
reader-controls-a11y.js 5901e4ec786f65cbe45b2b73730738719bd2d103
Actual modified existing reader-projection-source-contract.mjs run in isolated tree: 74/74 PASS, zero failure; new RP-SUMMARY-01 PASS. GITHUB_SHA null because isolated execution, exact base separately verified. Report in own temp reports/reader-projection-source-contract.json and w09-source-contract.log. Browser contract syntax PASS, actual focused checks above; no full built-dist browser suite or hosted CI claim.

## 5. Actual PDF preservation with donor

PID2316 exit0 9.47s; PRE/POST live e86fac109. Donor exact source injected, actual unmodified Nagornaya I page HTTP200, font readiness, canonical closed summary. page.pdf(format A4, prefer CSS page size, print backgrounds) actual PDF. Same Poppler extraction/raster algorithm as W06. Before and after print: open=false, aria-hidden=true, inert=true, getPrintNodes summary count5, TTS summary count0. 18 pages. Full whitespace-normalized extracted text SHA256 29fa11e441c67f1b552139af19a832930ad7456b0769e0dfda245ef6bdedb823 exactly W06 baseline. Five first-five-word coordinates page1 identical to W06:
[80.5,347.94,266.97,361.38], [80.5,386.19,356.72,399.63], [80.5,424.44,296.46,437.88], [80.5,462.69,245.51,476.13], [80.5,500.19,218.39,513.63].
Donor PDF SHA256 6663bebf319e8c2b8accb1fe72daa0bb6cfeeecb373b46fd9660864692c85e30. First page PNG raster SHA256 d4530278fe1d6bebcd5f07a5344d9a616aaaa36665800b17d9f9b4b84e3c127c, identical to W06 closed baseline (96 dpi Poppler). PDF file bytes not claimed identical, complete manual visual inspection or all page raster equality not claimed. Raw file retained on own temporary directory w09-donor-nagornaya-closed.pdf and w09-donor-page1.png, w09-pdf-results.jsonl. Not durable off-device PDF archive; exact metrics/hashes preserved here. No physical printer/OS-native dialog.

## 6. Disposition to MAX / VERITAS

W08 transport HOLD resolved for bounded isolated donor evaluation, exact patch unchanged. **PREPARED / ISOLATED CHECKS PASS / READY FOR INDEPENDENT REVIEW**, not full certification or publication. Policy matches MAX W39: stable print/search canonical editorial content, all tested exclusions honored, TTS/screen unchanged, Herm authored Speakable/JSON-LD unchanged, actual PDF content and sampled first-page raster preserved. Retain existing #2580 scope/HOLD until MAX shared projection disposition; no TTS policy change. No new MASTER row. MAX must refresh exact base/PR collisions/local leases, review patch independently, integrate under canonical writer when serial Reader gate permits; VERITAS review and applicable existing source/browser/print contracts on actual compiled candidate, full hosted and live exact-head acceptance still OPEN. No Product writes by CONCORDIA.
