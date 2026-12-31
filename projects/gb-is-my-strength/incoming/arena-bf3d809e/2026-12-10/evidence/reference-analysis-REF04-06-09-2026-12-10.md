# Reference analysis — REF04 / REF06 / REF09 opened and inspected (2026-12-10)

**Agent:** arena-bf3d809e · **Method:** the original `.webp` files were downloaded from Product `docs/design-references/selected/01_genealogy_references/` at main `850a1ca48` and **viewed as images** (not inferred from filenames or third-party descriptions), per VISUAL_LOOP_PROTOCOL §0.1.

| File | Bytes (main) | Role |
|---|---|---|
| `04_bibleyskiy-atlas-rodosloviy.webp` | 71 958 | L0 overview — «От Адама до Иисуса Христа» |
| `06_genealogiya-12-kolen-izrailevyh.webp` | 76 024 | L1 family/tribes — «12 Колен Израилевых — РАСШИРЕННЫЙ ВИД» |
| `09_genealogiya-semi-avraama.webp` | 100 518 | Family with mothers — «Авраам и его семья» |

## REF04 — composition requirements (L0)
- Center: golden spine as large cards (Адам, Ной, Авраам, Иаков (Израиль), Давид, Иисус Христос / Мессия) with icons; title crown; subtitle «Библейский атлас родословий».
- Flanks: thematic cluster cards, each «+множество имён» with a **fan of small dots radiating outward** (collapsed members). Left: Допотопные патриархи, Народы от Ноя, Потомки Авраама, 12 колен Израиля, Матфей 1. Right: Народы и племена, Левиты, Дом Давида, Родственники Господа/традиции, Лука 3.
- Left sidebar: era chapters (Сотворение Быт 1–5, Потоп Быт 6–9, Патриархи Быт 10–50, Царство 1–2 Царств, Плен Иер./Дан., Исполнение Евангелия) + «О проекте».
- Right sidebar: «Карта (мини-карта)» of the **real graph** with viewport rectangle; zoom 100% row; search; filters (Все линии / Все периоды; «Только ключевые узлы»; «Скрыть пустые»); quick links list (Адам — Иисус Христос, Патриархи от потопа, …).
- Bottom: legend — Мессианская линия (solid gold), Линия патриархов, Линия народов, Евангельская линия, «Пунктир — связь между линиями», «Свёрнутая группа (множество узлов)».
- Top: «Обзорный масштаб: показаны только ключевые узлы» + Поделиться / Сохранить вид / «?».
- Semantic takeaway: collapsed-group semantics are **declared in the visual language** (legend), fans are real members, dotted edges mean cross-line relations.

## REF06 — composition requirements (L1 radial family)
- Center medallion Иаков (Израиль) with dates «ок. 2006–1876 до Р.Х.»; 12 sons arranged radially: numbered badges 1–12 (birth order), icon, name, verse ref (Быт 29:32 … 30:24).
- Side panels linked BY LINE to specific sons: Священническая линия (from Левий, blue), Левитские роды (Гирсониты/Каафиты/Мерариты with name columns), Мессианская линия (from Иуда, red: Фарес→Есром→Арам→Аминадв→Наассон→Иисус Христос, dashed for gaps).
- Left sidebar: ЭПОХА/ПЕРИОД timeline with dates (Сотворение 4004–2242 до Р.Х. … Новый Завет). Right: «КАРТА РАССЕЛЕНИЯ» mini-map + filters (Поколения/Тип/Показать) + quick links (Древо патриархов, Завет с Авраамом, Наследие колен, Священство и служение, Пророчество о Мессии).
- Context bars with verses (Быт 35:22–26; note on Joseph's double portion Быт 48:5–6 with «Подробнее об Иосифе»).
- Semantic takeaway: expansion is an ego-centered radial composition with birth-order badges; related **line panels** are first-class link targets (not person nodes); mobile geometry must be designed independently (not on this reference).

## REF09 — composition requirements (family with mothers)
- Generational cards (portrait, name, role, verses, journey places, dates): Авраам+Сарра (couple glyph), Агарь, Исаак+Ревекка, Измаил, Иаков+Исав, then Jacob's four wives Лиа/Рахиль/Вилпа/Зилпа (with servant class marked), then **children grouped in mother boxes**: «Сыны Лии» (Рувим, Симеон, Левий, Иуда, Иссахар, Завулон), «Сыны Рахили» (Иосиф, Вениамин), «Сыны Вилпы» (Дан, Неффали), «Сыны Зилпы» (Гад, Асир) + Дина separate card.
- Couple/marriage glyph edges; dashed = «Другие связи»; legend: Мужчина, Женщина, Служанка, Брак, Родственная связь, Другие связи; «Показать поколения» control.
- Right: «КАРТА ПУТЕШЕСТВИЙ» (mini journey map: Харан, Ханаан, Харанский, Ур Халдейский, Египет) + quick links + «ИЗУЧИТЬ ДАЛЬШЕ».
- Semantic takeaway: complex biblical families are shown by **mother-grouped children** (no false maternal edges); servants are a distinct class; journeys are mapped per person.

## Cross-reference conclusions for the G09 slice
1. Fans (REF04) = real collapsed members with honest counters — decorative dots do not satisfy the reference.
2. L1 expansion (REF06) = radial, birth-order badges, line panels as link targets — must live in graph space (G09), with independent mobile composition.
3. Family semantics (REF09) = mother-grouped children, couple glyphs, servant class — matches the curated corpus model (spouse/legal-parent/child-index relations in G01/G02).
4. Cross-line dotted edges and «Свёрнутая группа» legend are part of the honest visual vocabulary to preserve.
