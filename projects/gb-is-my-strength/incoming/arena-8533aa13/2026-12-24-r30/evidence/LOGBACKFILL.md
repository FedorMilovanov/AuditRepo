# LOGBACKFILL — точные фрагменты утраченных `.log`-evidence r26–r29 (сами .log не были закоммичены: .gitignore `*.log`)

Восстановлено из дословных цитат в REPORT тех же пакетов (числа там приводились из живых логов).

## r26 — `their-contract-webkit-efd98e64.log`
- «390x844: expected=154… Genealogy browser contract: PASS» + отказ 1440×1000 (Split View dialog timeout).

## r27 — `their-contract-chromium-ce89328.log`
- «Initial L0 must show every story anchor» passes; `expected=154, initial=5, fit=5`.
- `wk-ce89328-200ms-try*.log`: 1440×1000 PASS с waitForTimeout(200) после Split View.

## r28 — их контракт 320×760 на 65667499/24b01f3896 (`their-contract-*-320x760-*.log`)
- chromium: `::error title=Genealogy browser contract::Initial L0 must show every story anchor | actual ['abram','adam','david','jesus'] | - 'noah'`;
- diag (`their-contract-chromium-320x760-diag.log`): `scrollY 0→3429, canvas 438→384, scale 0.0252924→0.0216438, Показано 5→4 из 154`;
- webkit 24b01f3896: per-viewport PASS, 390×844 initial=5 fit=5 search=3; 1440×1000 initial=5 fit=5 search=5; spatial vertical slice PASS; negative witness «failed for the wrong reason», actual=assertSplitLifecycle:591 dialog «Две родословные Христа» 30s timeout;
- `their-contract-webkit-24b01f38-1440-200ms.log`: 1440×1000 PASS с 200ms.

## r29 — `their-contract-*-{5528609,056f3d5}.log`, `their-semantic-projection-contract-5528609.log`
- контроль 056f3d5feb chromium 320×760: `::error … Initial L0 must show every story anchor | actual ['abram','adam','david','jesus'] | - 'noah'`;
- 552860971: chromium полный initial=5; webkit initial-L0 все 5 якорей, коллизия adam/noah `overlapScreenY=3.986` при zoom `0.0222297297` измерена, reflow noah `y:1956→2495.2097`;
- `their-semantic-projection-contract-5528609.log`: EXIT=0 — 5 якорей, collision witness `[['adam','noah']]` в fit 320×393, L0 не подавляет якоря, боксы после reflow не перекрываются.

## r30 — свежие (реальные файлы .txt в этом пакете)
- `their-contract-chromium-320x760-cb2250b.txt`: `::error … Initial L0 must show every story anchor | actual ['abram','adam','david','jesus'] | - 'noah'` — owner head cb2250b48b, фикса НЕТ;
- `their-contract-webkit-1440x1000-cb2250b.txt`: `::error … locator.waitFor: Timeout 30000ms exceeded … getByRole('dialog', { name: 'Две родословные Христа' })` — гонка Split View жива на owner head.
