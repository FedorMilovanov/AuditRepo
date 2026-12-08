# Учёт границ покрытия 17 маршрутов слота 2

Якорь Product `b3b054c3126a1f15f3a4107764127584c44932c0`. Это карта выполненной работы, **не** новая очередь задач и не приёмка публикации. Для каждого маршрута прочитан основной текстовый source-owner; это **не** означает полного утверждения о точности каждого предложения или проверки всех поверхностей.

Общее для 17: механическая source-проверка head: 12 literal PageHead, 5 MDX через общий Seo; не полная dist/head browser-проверка. Про источники, права, утверждения, карточки, изображения и интерактив нельзя выводить `PASS` только из чтения body. `—` ниже означает **не выполнялась предметная проверка всей поверхности**, не `N/A`.

| Route | Дополнительная проверка на этом маршруте | Что остаётся |
|---|---|---|
| `/articles/anatomiya-padeniya-pyat-stadiy/` | 8 quiz ID/sourceRef; механика индексов; выборочно смысл Q4 (D3), MDX head, минуты конфиг/frontmatter | Локально проверен Q4; остальные browser-состояния и полная предметная сверка других вопросов, карточки, внешние источники. |
| `/articles/dzhon-gill-chast-2-uchenyi/` | D1; 4 native quiz ID; выборочная источниковая атрибуция Уэсли; известные CR-01/QE-01/02; локальная выборка изображения пера | Полный текст источников и права, все карточки/shell, live SHA и live-browser для D1, no-JS подпись HOLD. |
| `/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/` | выборочные страницы TMSJ и повтор CR-02; 10 native quiz без literal href; hosted CI FAQ на точном SHA; ранее известная подпись карточки | Полный оригинал, права, смысл всех вопросов, изображения и собственный browser. |
| `/articles/kogda-uhodit-kogda-ostavatsya/` | 8 quiz ID/sourceRef и ручная сверка ключей и объяснений с разделами; D7; MDX head, минуты конфиг/frontmatter | Локально проверен Q5; другие browser-состояния, внешняя экзегеза и безопасность альтернатив, карточки и внешние источники. |
| `/articles/novoe-serdce/` | literal TOC/body IDs; 2 related минуты vs target source | Browser навигация, визуальное качество изображений и внешние источники. |
| `/articles/petr-i-iuda-padenie-ili-otstuplenie/` | 6 вопросов этой части из общего пула сопоставлены с MDX; 20 TOC IDs; 3 toc summary; MDX head/минуты; D5 | Browser quiz, все 20 summary, все внешние источники и остальные карточки. |
| `/articles/religioznoe-serdce/` | literal TOC/body IDs; 2 related минуты vs target source | Browser навигация, quiz, изображения, внешние источники. |
| `/articles/serdce-i-iskushenie/` | literal TOC/body IDs; 2 related минуты (D2); сверка двух английских цитат Оуэна с цифровыми воспроизведениями | Другие авторы и права, остальные runtime-состояния, quiz и изображения. |
| `/articles/serdce-pod-skorbyu/` | literal TOC/body IDs; 2 related минуты (D2) | Остальные источники, остальные runtime-состояния, quiz и изображения. |
| `/articles/starye-dorozhki-serdca/` | literal TOC/body IDs; 2 related минуты vs target source | Источники, остальные runtime-состояния, quiz и изображения. |
| `/articles/tma-na-serdce/` | literal TOC/body IDs; 2 related минуты vs target source; целевое значение D2 | Сверка цитат Роджерса, права, остальные runtime-состояния, quiz и изображения. |
| `/baptisty-rossii/dva-sezda-1884/` | основной Body и native head; выборка цифровых вторичных источников по двум конференциям и Каргелю | Архивные источники и протоколы, права на иллюстрации, карточки и browser. |
| `/baptisty-rossii/podpolnaya-pechat/` | основной Body и native head; выборка Беляковой и цифрового Бюллетеня №81, разночтение датировки Старых Кодаков — HOLD | Скан и архивные источники, права на иллюстрации, карточки и browser. |
| `/hard-texts/angely-pod-mrakom-iuda-6-7-2-petra-2/` | MDX head; карточка Genesis 6 source, минуты и размер cover; D5; `quiz: []` в конфиге | Не считать общий quiz N/A по одному пустому массиву; внешние источники, другие клики и расширенный browser. |
| `/hard-texts/mozhno-li-doveryat-1-enohu-kanonicheskiy-audit/` | MDX head; карточка Genesis 6 source, минуты и размер cover; D5; `quiz: []` в конфиге | Источники/языковые версии 1 Еноха и рукописи, другие карточки и расширенный browser. |
| `/nagornaya/chast-2/` | фактический MainShell; 4 native quiz ID; D4; ранее известные QE-02/05; source-путь comparison и выборочная сверка Грина (D6); text extraction | Локально просмотрена карточка D6; остальные источники и claims, другие browser-состояния и snippet. |
| `/nagornaya/nakhodki/` | MainShell и native head; повтор карточки Чау, ранее отмеченной как HOLD | Оригинал Чау целиком, все карточки и ссылки, browser. |

Методы и точные границы: [surface review](surface-review.md), [quiz](quiz-review.md), [апостасия и TOC](apostasy-quiz-review.md), [первоисточники](primary-source-review.md), [live text](live-text-witness.md), [desktop fragments](desktop-fragments-review.md) и [hosted CI](hosted-ci-witness.md). Машинные пробы не равны семантической проверке, а извлечение публичного текста не равно управляемой browser-сессии.


Для 10 маршрутов выполнена ограниченная desktop-проба, для трёх из них также mobile-проба; D1/D2/D3/D5/D6/D7 имеют адресные свидетельства, остальные поверхности не получают автоматического PASS. Условия и JSON — [isolated runtime](isolated-runtime-witness.md).
