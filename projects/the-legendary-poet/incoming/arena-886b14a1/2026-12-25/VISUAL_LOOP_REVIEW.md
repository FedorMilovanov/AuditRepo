# TLP — VISUAL LOOP и видео-проверка (2026-12-25)

Объект: локальная production-сборка TLP `267d40f6` (`vite preview`, 127.0.0.1:4173). Продакшен thelegendarypoet.ru из песочницы недоступен (TLS SSL_ERROR_SYSCALL), поэтому все выводы относятся к локальной сборке.

## BROWSER_SETUP
- BROWSER_REQUIRED: YES (визуальный цикл, видео)
- BROWSER_SETUP: INSTALLED (Runtime Manager, профиль `chromium`, префикс `/tmp/arena-w12-runtime`, пин `@sparticuz/chromium@153.0.0` + `playwright@1.64.1`)
- CHROMIUM_VERSION: 153.0.8010.0 (assert на каждом запуске; запуск, где `executablePath()` вернул 158.0.8127.0 из общего `/tmp/chromium`, отброшен и повторён с собственным TMPDIR)
- LD_LIBRARY_PATH: `/tmp/arena-w12-smoke/browser/chromium-libs/lib`
- SMOKE_TEST: PASS (`evidence/visual-loop/browser-task-smoke.json`)
- MEDIA: профиль `media` восстановлен, ffmpeg H.264 smoke PASS (`media-task-smoke.json`)
- Подстановка: Playwright для записи видео требует ffmpeg в кэше `~/.cache/ms-playwright/ffmpeg-1013/`; туда положен симлинк на ffmpeg из профиля media (вне репозитория). Это локальная подстановка, не часть продукта.

## Охват
- Viewports: 1440×900 (desktop), 390×844 (mobile). Состояния: home (before 150 мс и settled 2.5 с), /poets/, /poets/alexander-pushkin/, /ratings/, /essays/brik-case/, /music/blok-kulikovo-part-1/, неизвестный маршрут (404).
- Интеракции: мобильное меню (открыть → Escape → закрыть), видео; поиск поэтов `zzqxqx` на desktop.
- Ошибки: pageerror 0; console error 4 — все `ERR_CONNECTION_CLOSED` на внешних картинках эссе brik-case (ограничение песочницы, не дефект сайта); HTTP статусы 200 на всех маршрутах (включая soft-404 — известное наблюдение).

## Просмотренные кадры (реально открыты и просмотрены)
| Кадр | Что видно | Оценка |
|---|---|---|
| desktop-home-settled.png | Тёмная hero, портреты, заголовок | Композиция цельная, без обрезки |
| mobile-home-settled.png | Портреты-карточки 3×2, заголовок, бегущая строка, нижняя навигация | Нижнее меню перекрывает начало блока «Каталог / Зал поэтов» в первом экране — ожидаемо для fixed-навигации |
| desktop-ratings-settled.png | Hero «Поэты в оценке читателей», плашка «общий backend не подключён», счётчики 16 / 0 / 0 / 0 | Честно отражает сборку без VITE_COMMUNITY_API_URL; в проде не проверено |
| mobile-menu-open.png / frames f005 | Оверлей со списком разделов, поле поиска с фокусом | Работает |
| mobile-menu-closed / frames f009 | Возврат на главную, меню закрыто | Работает |
| mobile-poet-pushkin-settled.png | Hero поэта на 390px: заголовок «Александр Пушкин» и подзаголовок частично перекрыты нижней навигацией в первом экране | Наблюдение (кандидат); прокрутка не проверена, строка не подтверждена как дефект |
| desktop-unknown-404-settled.png | «Страница Не Найдена», три кнопки | Визуально корректно; HTTP 200 (soft-404) |
| desktop-essay-brik-settled.png | Обложка-реконструкция с подписью, заголовок | Корректно; внешние картинки в песочнице недоступны |
| desktop-poets-search-empty.png | Поиск `zzqxqx`: поле с фокусом, теги и сортировка под полем; счётчик «Найдено гениев 0» | Счётчик 0 видим; текст пустого состояния ниже сгиба — не просмотрен на этом кадре |

Не просмотрены как изображения: остальные settled-скриншоты (poets-index, poet-pushkin desktop, music, essay mobile, ratings mobile, 404 mobile) и полноэкранные кадры. Их статусы и ошибки зафиксированы только в receipt.json. Этот пункт остаётся открытым, если потребуется полное покрытие по протоколу.

## Видео
- `evidence/visual-loop/video/page@*.webm` (390×844, мобильное меню, 5 кадров 2 fps в `frames/`). Кадры просмотрены: открытие и закрытие работают, переходы без артефактов в просмотренных кадрах.

## Claim boundary
- Подтверждено: локальная сборка, Chromium 153.0.8010.0, два viewport, перечисленные кадры и меню.
- Не подтверждено: продакшен и community backend (сеть недоступна; TLP-AUD-001 остаётся условным, см. BUG_MATRIX.md); Firefox/WebKit (WebKit требует отдельного контракта); реальные устройства и touch; GPU; screen reader; полное покрытие всех 49 маршрутов визуально.
- Новые строки в MASTER-матрицу не добавлены: наблюдение по нижней навигации требует классификации сигнала и exact-anchor applicability.
