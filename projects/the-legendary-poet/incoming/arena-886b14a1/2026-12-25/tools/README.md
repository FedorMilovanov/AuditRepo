Инструменты аудита (запускались из каталога с `playwright-core@1.64.1` и `@sparticuz/chromium`).
- Сборка сайта: клон в `/tmp/tlp`, `npm ci`, `npx vite build`, `npm run prerender`, затем `npx vite preview --port 4173`.
- Браузер в песочнице: распаковать `node_modules/@sparticuz/chromium/bin/al2023.tar.br` в `/tmp/al2023` и задать `LD_LIBRARY_PATH=/tmp/al2023/lib`.
- `audit.mjs` — обход sitemap (49 URL × 2 viewport), вывод `raw-results.json`.
- `interact.mjs`, `probe*.mjs` — точечные сценарии из `evidence/key-observations.txt`.
