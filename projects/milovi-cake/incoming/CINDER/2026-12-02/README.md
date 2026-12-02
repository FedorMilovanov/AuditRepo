# CINDER — независимый аудит Milovi Cake / Milovi School / VCM

- Agent: **CINDER** (независимый аудитор; не MAX, без подчиненных ролей и субагентов)
- Project: **MILOVI GALAXY**, основной бенефициар — **Milovi Cake**
- Date: **2026-12-02**
- AuditRepo branch: `arena/3eef4934-auditrepo`
- AuditRepo base: `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Source repo: `FedorMilovanov/Milovi_Cake` (read-only на этом этапе)
- Audited anchor: `c02678ae8229ccae88116e71231e2d97c0748b7b` — точно совпадает с live `https://milovicake.ru/release.json` на дату аудита
- Browser: изолированный Chromium `153.0.8010.0` (Playwright), локальный сервер `http://localhost:8899` из read-only клона
- VCM: `FedorMilovanov/Video-Channel-Manager` (read-only клон `/tmp/vcm`), без provider-write команд

## Состав пакета

- `REPORT.md` — основной отчет в требуемой структуре.
- `browser-report.json` — матрица 5 маршрутов × 3 viewport (HTTP, console, failed requests, LCP/CLS, размеры, изображения).
- `axe-final-report.json` — axe-core 4.10.2, 9 маршрутов × 2 viewport × 2 темы, с прогревом reveal.
- `suburb-dark-contrast-axe.json` — целевой axe на `#story` Мурино в темной теме, mobile 360 и desktop 1440.
- `suburb-dark-styles-matrix.json` — computed style всех 14 пригородов в темной теме.
- `suburb-theme-contrast.json` — сравнение light/dark computed style.
- `targeted-report.json` — overflow, no-JS, CDN-blocked gallery probes.
- `gallery-consent-report.json`, `gallery-interactions-report.json`, `gallery-share-swipe-report.json` — lightbox, фильтры, видео, share/copy.
- `consent-flow-report.json`, `consent-reopen-report.json` — deny/allow/persistence/reopen/focus trap/request gating.
- `scroll-menu-report.json` — горизонтальная прокрутка, клавиатурный фокус, mobile menu.
- `peer-pavlova-verify.json` — независимая проверка находки SABLE `MC-CATALOG-ATTR-ESCAPE-001`.
- `peer-caliper-grammar-count.json`, `peer-caliper-grammar-rendered.json`, `peer-caliper-grammar-verify-summary.json` — независимая проверка CALIPER `MC-GEO-CHIP-GRAMMAR-001`; подтверждены 40 ошибок на 10 пригородах (не 68 на 14).
- `peer-saffron-gallery-cls-verify.json`, `peer-saffron-gallery-cls-trace.json`, `peer-saffron-gallery-cls-lighthouse.json`, `peer-saffron-gallery-cls-ab-injected.json` — независимое подтверждение SAFFRON gallery CLS: 2/3 Lighthouse runs at 412×915 DPR1.75 (CLS 0.0688179) and direct geometry trace (0.0941290 at 390×844 DPR2). Lab mechanism only; not field CrUX.
- `peer-saffron-phone-src-verify.json` — DPR matrix: 5 small-card AVIFs at DPR 1/1.75 versus 0 at DPR 2/3.
- `peer-caliper-faq-target-verify.json` — подтверждает размер FAQ summary 312×22 px; по классификации CALIPER это не нарушение WCAG 2.5.8, а optional polish.
- `peer-caliper-asset-revision-verify.json` — проверка CALIPER-MC-04: versioned мутации consent loader реально блокируются обеими проверками, а указанная в peer reproduction замена в Gatchina является no-op.
- `current-head.json` — live/current `main` check at `025b9b24` and the files relevant to each finding.
- `peer-pavlova-current-head-verify.json`, `peer-suburb-current-head-styles.json`, `peer-saffron-current-head-cls.json`, `peer-saffron-current-head-lighthouse.json` — recheck on Product current `main` `025b9b24` (one commit after the audit anchor): Pavlova, suburb dark token defect and gallery CLS persist.
- `performance-network-probe.json` — CDP network/resource census desktop+mobile; desktop получает скрытый mobile poster, но это наблюдение без заявленного порогового дефекта.
- `shots/` — 24 скриншота, включая темную тему `#story` Мурино и чипы Гатчины.

## Ограничения

- Product-репозитории не изменялись; реальных заказов, сообщений, публикаций и provider writes не было.
- Прямой shell `curl` к `milovicake.ru` в sandbox падает на TLS (`SSL_ERROR_SYSCALL`), поэтому live читался через host `fetch_page`; визуальные/интерактивные выводы — только локальный Chromium на точном SHA.
- `read_file` не дал image-vision; визуальные утверждения опираются на DOM/CSS/axe/pixel measurements, а не на субъективный просмотр.
- VK community/clips отдали только JS-shell; текущий native VK inventory не установлен. Rutube не предлагается к публикации/`sameAs`/`llms.txt`.
