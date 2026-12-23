# Редакционный аудит «Господь Бог — Сила Моя» — полная инвентаризация и журнал исследований (с 2026-12-10)

**Режим:** строго READ ONLY к Product (`FedorMilovanov/gb-is-my-strength`), `main` и PR.
**Product anchor:** `FedorMilovanov/gb-is-my-strength@5427d47bc345c7d4cdccd7a6f28f16ceceed89ef` (после PR `#2584`).
**Статус документа:** единый рабочий журнал независимого редакционного аудитора и полная инвентаризация опубликованного корпуса. **Не** является второй MASTER-матрицей; активным владельцем багов остаётся `projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md`, а прежние волны зафиксированы в `verification/2026-11-11-editorial-evidence-decision-index.md`.

## 1. Полная инвентаризация опубликованных маршрутов (115 статических `.astro` маршрутов)

Ключ атрибуции: `route → actual imported Body/MDX owner` (архивные MDX-тени, не владеющие маршрутом, не считаются публикуемым текстом).

| № | Маршрут | Категория | Фактический владелец контента | Объём тела (байт) | Раздел источников | Связь с прошлыми волнами / статус |
|---:|---|---|---|---:|:---:|---|
| 1 | `/about/` | Сервисный / Раздел | `src/pages/about/index.astro` | 209 | Нет | Хаб/навигация/карта |
| 2 | `/app/` | Сервисный / Раздел | `src/pages/app/index.astro` | 38676 | Да | Хаб/навигация/карта |
| 3 | `/articles/20-antisovetov-pastoru/` | Богословие / Экзегетика / Пастораль (Astro) | `src/components/article-pilots/antisovetov/AntisovetovBody.astro` | 291553 | Да | Ожидает глубокого редакционного аудита |
| 4 | `/articles/anatomiya-padeniya-pyat-stadiy/` | Пасторская серия (MDX) | `src/content/articles/anatomiya-padeniya-pyat-stadiy.mdx` | 31325 | Да | Ожидает глубокого редакционного аудита |
| 5 | `/articles/cerkovnaya-disciplina-vlast-granicy-zashchita/` | Пасторская серия (MDX) | `src/content/articles/cerkovnaya-disciplina-vlast-granicy-zashchita.mdx` | 40868 | Да | Ожидает глубокого редакционного аудита |
| 6 | `/articles/chto-bibliya-nazyvaet-serdcem/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/chto-bibliya-nazyvaet-serdcem/ChtoBibliyaBody.astro` | 49311 | Да | Ожидает глубокого редакционного аудита |
| 7 | `/articles/diotrefy-nashego-vremeni/` | Церковное устройство (Astro) | `src/components/article-pilots/diotrophes/` | 96874 | Да | Ожидает глубокого редакционного аудита |
| 8 | `/articles/dzhon-gill-chast-1-chelovek/` | Серия «Джон Гилл» (Astro) | `src/components/article-pilots/gill-part1/` | 86227 | Да | Ожидает глубокого редакционного аудита |
| 9 | `/articles/dzhon-gill-chast-2-uchenyi/` | Серия «Джон Гилл» (Astro) | `src/components/article-pilots/gill-part2/` | 118010 | Да | Ожидает глубокого редакционного аудита |
| 10 | `/articles/dzhon-gill-chast-3-nasledie/` | Серия «Джон Гилл» (Astro) | `src/components/article-pilots/gill-part3/` | 159571 | Да | Wave 6/AQ-10 (`WORK_QUEUE`: slug↔номер части) |
| 11 | `/articles/dzhon-gill-chast-4-ekzeget/` | Серия «Джон Гилл» (Astro) | `src/components/article-pilots/gill-part4/` | 66392 | Да | Завершено (E8, 2026-12-10; `GILL4-01..GILL4-07`, учтён `AQ-10`) |
| 12 | `/articles/dzhon-gill-istoricheskiy-kontekst/` | Серия «Джон Гилл» (Astro) | `src/components/article-pilots/gill-context/` | 109463 | Да | Ожидает глубокого редакционного аудита |
| 13 | `/articles/dzhon-gill-spravochnik/` | Серия «Джон Гилл» (Astro) | `src/components/article-pilots/gill-spravochnik/` | 56671 | Да | Ожидает глубокого редакционного аудита |
| 14 | `/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/` | Богословие / Экзегетика / Пастораль (Astro) | `src/components/article-pilots/hermenevtika/HermenevtikaBody.astro` | 188603 | Нет | Wave 6 + MASTER `GBS-HERMENEUTIKA-TRANSLATION-AND-COPY-QUALITY` (OPEN полная сверка pp. 113–139) |
| 15 | `/articles/` | Хаб / Каталог | `src/components/articles/ArticlesMain.astro` | 904 | Нет | Хаб/навигация/карта |
| 16 | `/articles/kak-hranit-serdce/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/kak-hranit/KakHranitBody.astro` | 30898 | Да | Ожидает глубокого редакционного аудита |
| 17 | `/articles/kak-menyaetsya-serdce/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/kak-menyaetsya/KakMenyaetsyaBody.astro` | 33332 | Да | Ожидает глубокого редакционного аудита |
| 18 | `/articles/kod-da-vinchi/` | Апологетика / История (Astro) | `src/components/article-pilots/kod-da-vinchi/` | 136113 | Да | Завершено (E8, 2026-12-10); также MASTER контраст/квиз/a11y/печать |
| 19 | `/articles/kogda-chelovek-uhodit-ot-very/` | Серия «Отступление» (MDX) | `src/content/articles/kogda-chelovek-uhodit-ot-very.mdx` | 49861 | Да | Ожидает глубокого редакционного аудита |
| 20 | `/articles/kogda-uhodit-kogda-ostavatsya/` | Пасторская серия (MDX) | `src/content/articles/kogda-uhodit-kogda-ostavatsya.mdx` | 34452 | Да | Ожидает глубокого редакционного аудита |
| 21 | `/articles/krajne-li-isporcheno-serdce/` | Богословие / Экзегетика / Пастораль (Astro) | `src/components/article-pilots/krajne/KrajneBody.astro` | 156360 | Да | Завершено (E8, 2026-12-10); также MASTER квиз/контраст/печать/button |
| 22 | `/articles/lot-i-sodom/` | Экзегетика / Археология (Astro) | `src/components/article-pilots/lot/` | 79755 | Да | Завершено (E8, 2026-12-10) |
| 23 | `/articles/myslennaya-zhizn-serdca/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/myslennaya/MyslennayaBody.astro` | 36670 | Да | Ожидает глубокого редакционного аудита |
| 24 | `/articles/nebo-sarsekim-jeremiah-39/` | Археология/экзегетика (MDX) | `src/content/articles/nebo-sarsekim-jeremiah-39.mdx` | 31701 | Да | Ожидает глубокого редакционного аудита |
| 25 | `/articles/nesovershennyy-chelovek-v-nesovershennoy-cerkvi/` | Пасторская серия (MDX) | `src/content/articles/nesovershennyy-chelovek-v-nesovershennoy-cerkvi.mdx` | 35111 | Да | Ожидает глубокого редакционного аудита |
| 26 | `/articles/novoe-serdce/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/novoe-serdce/NovoeSerdceBody.astro` | 43809 | Да | Ожидает глубокого редакционного аудита |
| 27 | `/articles/osvobozhdennoe-serdce/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/osvobozhdennoe/OsvobozhdennoeBody.astro` | 28219 | Да | Ожидает глубокого редакционного аудита |
| 28 | `/articles/otreklis-ot-hrista-istoriya-cerkvi/` | Серия «Отступление» (MDX) | `src/content/articles/otreklis-ot-hrista-istoriya-cerkvi.mdx` | 36230 | Да | Ожидает глубокого редакционного аудита |
| 29 | `/articles/otstuplenie-chto-govorit-bibliya/` | Серия «Отступление» (MDX) | `src/content/articles/otstuplenie-chto-govorit-bibliya.mdx` | 48755 | Да | Ожидает глубокого редакционного аудита |
| 30 | `/articles/otstupniki-biblii-iuda-saul-ierovoam-dimas/` | Серия «Отступление» (MDX) | `src/content/articles/otstupniki-biblii-iuda-saul-ierovoam-dimas.mdx` | 37943 | Да | Ожидает глубокого редакционного аудита |
| 31 | `/articles/petr-i-iuda-padenie-ili-otstuplenie/` | Серия «Отступление» (MDX) | `src/content/articles/petr-i-iuda-padenie-ili-otstuplenie.mdx` | 41692 | Да | Ожидает глубокого редакционного аудита |
| 32 | `/articles/podrostok-za-kadrom-chto-delat-tserkvi/` | Подростковая/семейная серия (MDX) | `src/content/articles/podrostok-za-kadrom-chto-delat-tserkvi.mdx` | 80278 | Да | Ожидает глубокого редакционного аудита |
| 33 | `/articles/podrostok-za-kadrom-dvoynaya-zhizn/` | Подростковая/семейная серия (MDX) | `src/content/articles/podrostok-za-kadrom-dvoynaya-zhizn.mdx` | 92846 | Да | Ожидает глубокого редакционного аудита |
| 34 | `/articles/podrostok-za-kadrom-roditelyam-posle-razoblacheniya/` | Подростковая/семейная серия (MDX) | `src/content/articles/podrostok-za-kadrom-roditelyam-posle-razoblacheniya.mdx` | 114587 | Да | Ожидает глубокого редакционного аудита |
| 35 | `/articles/priznaki-zdorovoy-cerkvi/` | Пасторская серия (MDX) | `src/content/articles/priznaki-zdorovoy-cerkvi.mdx` | 35337 | Да | Ожидает глубокого редакционного аудита |
| 36 | `/articles/religioznoe-serdce/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/religioznoe/ReligioznoeBody.astro` | 28890 | Да | Ожидает глубокого редакционного аудита |
| 37 | `/articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy/` | Богословие / Экзегетика / Пастораль (Astro) | `src/components/article-pilots/rimlyanam7/Rimlyanam7Body.astro` | 60033 | Да | Wave 6 (W6-07: σάρκινος/σαρκικός) |
| 38 | `/articles/sem-tipov-razlichenie-uchiteley/` | Пасторская серия (MDX) | `src/content/articles/sem-tipov-razlichenie-uchiteley.mdx` | 28557 | Да | Ожидает глубокого редакционного аудита |
| 39 | `/articles/serdce-hrista-k-nemoshchnym/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/serdce-hrista/SerdceHristaBody.astro` | 77224 | Да | Ожидает глубокого редакционного аудита |
| 40 | `/articles/serdce-i-duh/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/serdce-iduh/SerdceIDuhBody.astro` | 56807 | Да | Ожидает глубокого редакционного аудита |
| 41 | `/articles/serdce-i-iskushenie/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/serdce-iskushenie/SerdceIskushenieBody.astro` | 34363 | Да | Ожидает глубокого редакционного аудита |
| 42 | `/articles/serdce-i-sokrovishche/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/serdce-sokrovishche/SerdceSokrovishcheBody.astro` | 29964 | Да | Ожидает глубокого редакционного аудита |
| 43 | `/articles/serdce-i-telo/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/serdce-telo/SerdceTeloBody.astro` | 31755 | Да | Ожидает глубокого редакционного аудита |
| 44 | `/articles/serdce-i-yazyk/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/serdce-yazyk/SerdceYazykBody.astro` | 35372 | Да | Ожидает глубокого редакционного аудита |
| 45 | `/articles/serdce-ne-v-odinochku/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/ne-v-odinochku/NeVOdinochkuBody.astro` | 31555 | Да | Ожидает глубокого редакционного аудита |
| 46 | `/articles/serdce-pod-skorbyu/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/serdce-skorb/SerdceSkorbBody.astro` | 32290 | Да | Ожидает глубокого редакционного аудита |
| 47 | `/articles/serdce-spravochnik/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/serdce-spravochnik/SerdceSpravochnikBody.astro` | 34245 | Да | Ожидает глубокого редакционного аудита |
| 48 | `/articles/skrytye-idoly-serdca/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/skrytye-idoly/SkrytyeIdolyBody.astro` | 35478 | Да | Ожидает глубокого редакционного аудита |
| 49 | `/articles/sovershennoletie-roditelskaya-vlast-chto-menyaetsya/` | Подростковая/семейная серия (MDX) | `src/content/articles/sovershennoletie-roditelskaya-vlast-chto-menyaetsya.mdx` | 87085 | Да | Ожидает глубокого редакционного аудита |
| 50 | `/articles/sovest-vnutrenniy-sud/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/sovest/SovestBody.astro` | 42738 | Да | Ожидает глубокого редакционного аудита |
| 51 | `/articles/starye-dorozhki-serdca/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/starye-dorozhki/StaryeDorozhkiBody.astro` | 40459 | Да | Ожидает глубокого редакционного аудита |
| 52 | `/articles/steven-lawson-samoobman-i-publichnyy-golos/` | Серия «Сердце» / Публикация (Astro) | `src/pages/articles/steven-lawson-samoobman-i-publichnyy-golos/index.astro` | 1409 | Нет | Wave 6 (W6-01..03: LAW-41, TMU overlap) |
| 53 | `/articles/strah-bozhij-rabskij-ili-synovnij/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/strah-bozhij/StrahBozhijBody.astro` | 26490 | Да | Ожидает глубокого редакционного аудита |
| 54 | `/articles/svoboda-vo-hriste/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/svoboda-vo-hriste/SvobodaVoHristeBody.astro` | 28274 | Да | Ожидает глубокого редакционного аудита |
| 55 | `/articles/teksty-pisaniya-kotorymi-manipuliruyut/` | Пасторская серия (MDX) | `src/content/articles/teksty-pisaniya-kotorymi-manipuliruyut.mdx` | 41855 | Да | Ожидает глубокого редакционного аудита |
| 56 | `/articles/tma-na-serdce/` | Серия «Сердце» / Публикация (Astro) | `src/components/article-pilots/tma-na-serdce/TmaNaSerdceBody.astro` | 59579 | Да | Ожидает глубокого редакционного аудита |
| 57 | `/articles/vernye-i-neizvestnye-zdorovoe-pastyrstvo/` | Пасторская серия (MDX) | `src/content/articles/vernye-i-neizvestnye-zdorovoe-pastyrstvo.mdx` | 44308 | Да | Ожидает глубокого редакционного аудита |
| 58 | `/articles/vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti/` | Подростковая/семейная серия (MDX) | `src/content/articles/vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti.mdx` | 98774 | Да | Wave 6/E5 (Гилл V.I–II подтверждён) |
| 59 | `/articles/vzroslyy-rebenok-doma-dengi-pomoshch-posledstviya/` | Подростковая/семейная серия (MDX) | `src/content/articles/vzroslyy-rebenok-doma-dengi-pomoshch-posledstviya.mdx` | 80735 | Да | Ожидает глубокого редакционного аудита |
| 60 | `/articles/vzroslyy-rebenok-ushel-kontakt-pokayanie-vozvrashchenie/` | Подростковая/семейная серия (MDX) | `src/content/articles/vzroslyy-rebenok-ushel-kontakt-pokayanie-vozvrashchenie.mdx` | 78305 | Да | Ожидает глубокого редакционного аудита |
| 61 | `/baptisty-rossii/dva-sezda-1884/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiDvaSezda1884Body.astro` | 44437 | Да | Wave 2/3/5 (`BCH-1884-01/02`, PR #2309 леакс) |
| 62 | `/baptisty-rossii/goneniya-i-sovest/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiGoneniyaISovestBody.astro` | 51837 | Да | Wave 2 (`1919`) |
| 63 | `/baptisty-rossii/` | Хаб «Баптисты России» | `src/components/baptisty-rossii/BaptistyRossiiBookLanding.astro` | 23839 | Да | Хаб/навигация/карта |
| 64 | `/baptisty-rossii/iniciativnaya-gruppa/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiIniciativnayaGruppaBody.astro` | 45477 | Да | Wave 2 (`BCH-1961-01`, `BCH-1965-01`) |
| 65 | `/baptisty-rossii/noch-na-kure/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiNochNaKureBody.astro` | 45143 | Да | Ожидает глубокого редакционного аудита |
| 66 | `/baptisty-rossii/peterburgskaya-liniya/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiPeterburgskayaLiniyaBody.astro` | 64225 | Да | Ожидает глубокого редакционного аудита |
| 67 | `/baptisty-rossii/podpolnaya-pechat/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiPodpolnayaPechatBody.astro` | 46943 | Да | Wave 3 (`1974` Христианин) |
| 68 | `/baptisty-rossii/sovetskaya-noch/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiSovetskayaNochBody.astro` | 50049 | Да | Wave 3 (`1923–1937`) |
| 69 | `/baptisty-rossii/spravochnik/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiSpravochnikBody.astro` | 54023 | Да | Wave 2/5/E5/E7 (1971 репродукция, PR #2292) |
| 70 | `/baptisty-rossii/vsehib-1944/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiVsehib1944Body.astro` | 37549 | Да | Wave 2/3 (`BCH-1944-01`, `BCH-1945-01`) |
| 71 | `/baptisty-rossii/yuzhnaya-shtunda/` | Книга «Баптисты России» (Astro) | `src/components/baptisty-rossii/BaptistyRossiiYuzhnayaShtundaBody.astro` | 49901 | Да | Ожидает глубокого редакционного аудита |
| 72 | `/bible-history-archaeology/` | Сервисный / Раздел | `src/pages/bible-history-archaeology/index.astro` | 132 | Нет | Хаб/навигация/карта |
| 73 | `/biografii/` | Сервисный / Раздел | `src/pages/biografii/index.astro` | 7386 | Нет | Хаб/навигация/карта |
| 74 | `/hard-texts/angely-pod-mrakom-iuda-6-7-2-petra-2/` | Серия «Трудные тексты» (MDX) | `src/content/articles/angely-pod-mrakom-iuda-6-7-2-petra-2.mdx` | 30713 | Нет | Wave 4/5/E5 (12-article calibration, Коротко) |
| 75 | `/hard-texts/blagovestie-mertvym-1-petra-4-5-6/` | Серия «Трудные тексты» (MDX) | `src/content/articles/blagovestie-mertvym-1-petra-4-5-6.mdx` | 27704 | Нет | Wave 4/5 (PA-02..05: цитата 1 Пет. 4:6, скачок логики, Коротко) |
| 76 | `/hard-texts/duhi-v-temnice-noi-kreshchenie-pobeda/` | Серия «Трудные тексты» (MDX) | `src/content/articles/duhi-v-temnice-noi-kreshchenie-pobeda.mdx` | 36515 | Нет | Wave 4/5 (PA-03: 1 Пет. 3:18, Коротко) |
| 77 | `/hard-texts/enoh-prorochestvoval-iuda-14-15-4q204/` | Серия «Трудные тексты» (MDX) | `src/content/articles/enoh-prorochestvoval-iuda-14-15-4q204.mdx` | 25742 | Нет | Wave 4/5 (4Q204) |
| 78 | `/hard-texts/genesis-6/` | Хаб «Трудные тексты» | `src/components/article-pilots/genesis6/Genesis6Hub.astro` | 7571 | Нет | Хаб/навигация/карта |
| 79 | `/hard-texts/` | Хаб «Трудные тексты» | `src/components/hard-texts/HardTextsMain.astro` | 957 | Нет | Хаб/навигация/карта |
| 80 | `/hard-texts/kniga-enoha-kotoroy-ne-bylo-kak-raznye-proizvedeniya-stali-korpusom/` | Серия «Трудные тексты» (MDX) | `src/content/articles/kniga-enoha-kotoroy-ne-bylo-kak-raznye-proizvedeniya-stali-korpusom.mdx` | 73998 | Да | Wave 4/5 (Коротко) |
| 81 | `/hard-texts/mozhno-li-doveryat-1-enohu-kanonicheskiy-audit/` | Серия «Трудные тексты» (MDX) | `src/content/articles/mozhno-li-doveryat-1-enohu-kanonicheskiy-audit.mdx` | 75780 | Да | Wave 4/5/E5 (калибровка) |
| 82 | `/hard-texts/otstuplenie-ot-very-iuda-evreyam-6/` | Серия «Трудные тексты» (MDX) | `src/content/articles/otstuplenie-ot-very-iuda-evreyam-6.mdx` | 79733 | Да | E5 (калибровка) |
| 83 | `/` | Сервисный / Раздел | `src/pages/index.astro` | 4953 | Нет | Хаб/навигация/карта |
| 84 | `/izbrannoe/` | Сервисный / Раздел | `src/pages/izbrannoe/index.astro` | 16364 | Нет | Хаб/навигация/карта |
| 85 | `/journal/dossiers/g3/history/` | Журнал / Досье | `src/components/journal/G3HistoryArticle.astro` | 11058 | Да | Ожидает глубокого редакционного аудита |
| 86 | `/journal/dossiers/g3/` | Журнал / Досье | `src/components/journal/G3Dossier.astro` | 49165 | Да | BIBLE_CORPUS_AND_G3_CLAIM_RECHECK + MASTER |
| 87 | `/journal/` | Журнал / Досье | `src/components/journal/JournalLanding.astro` | 6557 | Да | Ожидает глубокого редакционного аудита |
| 88 | `/karty/avraam/` | Карты / Атлас | `src/pages/karty/avraam/index.astro` | 575 | Нет | Хаб/навигация/карта |
| 89 | `/karty/early-church/` | Карты / Атлас | `src/pages/karty/early-church/index.astro` | 123 | Нет | Хаб/навигация/карта |
| 90 | `/karty/` | Карты / Атлас | `src/pages/karty/index.astro` | 960 | Нет | Хаб/навигация/карта |
| 91 | `/karty/ishod/` | Карты / Атлас | `src/pages/karty/ishod/index.astro` | 643 | Нет | Хаб/навигация/карта |
| 92 | `/karty/maccabim/` | Карты / Атлас | `src/pages/karty/maccabim/index.astro` | 119 | Нет | Хаб/навигация/карта |
| 93 | `/karty/melachim/` | Карты / Атлас | `src/pages/karty/melachim/index.astro` | 119 | Нет | Хаб/навигация/карта |
| 94 | `/karty/pavel/` | Карты / Атлас | `src/pages/karty/pavel/index.astro` | 116 | Нет | Хаб/навигация/карта |
| 95 | `/karty/revelation/` | Карты / Атлас | `src/pages/karty/revelation/index.astro` | 121 | Нет | Хаб/навигация/карта |
| 96 | `/karty/shoftim/` | Карты / Атлас | `src/pages/karty/shoftim/index.astro` | 118 | Нет | Хаб/навигация/карта |
| 97 | `/karty/shvatim/` | Карты / Атлас | `src/pages/karty/shvatim/index.astro` | 118 | Нет | Хаб/навигация/карта |
| 98 | `/karty/yeshua/` | Карты / Атлас | `src/pages/karty/yeshua/index.astro` | 117 | Нет | Хаб/навигация/карта |
| 99 | `/konfessii/` | Конфессии / Интерактив | `src/components/konfessii/KonfessiiMain.astro` | 1275 | Нет | Ожидает глубокого редакционного аудита |
| 100 | `/konfessii/russkij-baptizm/` | Конфессии / Интерактив | `src/components/konfessii/russkij-baptizm/Baptizm3DBody.astro` | 6818 | Нет | Ожидает глубокого редакционного аудита |
| 101 | `/map/` | Карты / Атлас | `src/pages/map/index.astro` | 1591 | Нет | Хаб/навигация/карта |
| 102 | `/nagornaya/chast-1/` | Серия «Нагорная проповедь» (Astro) | `src/components/nagornaya/chast-1/` | 89109 | Да | Ожидает глубокого редакционного аудита |
| 103 | `/nagornaya/chast-2/` | Серия «Нагорная проповедь» (Astro) | `src/components/nagornaya/chast-2/` | 61630 | Нет | Ожидает глубокого редакционного аудита |
| 104 | `/nagornaya/chast-3/` | Серия «Нагорная проповедь» (Astro) | `src/components/nagornaya/chast-3/` | 72961 | Да | Ожидает глубокого редакционного аудита |
| 105 | `/nagornaya/chast-4/` | Серия «Нагорная проповедь» (Astro) | `src/components/nagornaya/chast-4/` | 110409 | Нет | Ожидает глубокого редакционного аудита |
| 106 | `/nagornaya/chast-5/` | Серия «Нагорная проповедь» (Astro) | `src/components/nagornaya/chast-5/` | 100311 | Да | Ожидает глубокого редакционного аудита |
| 107 | `/nagornaya/` | Хаб «Нагорная проповедь» | `src/components/nagornaya/index/NagornayaIndexMain.astro` | 22790 | Да | Хаб/навигация/карта |
| 108 | `/nagornaya/istochniki/` | Серия «Нагорная проповедь» (Astro) | `src/components/nagornaya/istochniki/` | 0 | Нет | Ожидает глубокого редакционного аудита |
| 109 | `/nagornaya/nakhodki/` | Серия «Нагорная проповедь» (Astro) | `src/components/nagornaya/nakhodki/` | 0 | Нет | Ожидает глубокого редакционного аудита |
| 110 | `/nagornaya/seriya/` | Серия «Нагорная проповедь» (Astro) | `src/components/nagornaya/seriya/` | 24865 | Да | Ожидает глубокого редакционного аудита |
| 111 | `/otstupniki/` | Сервисный / Раздел | `src/pages/otstupniki/index.astro` | 17854 | Нет | Хаб/навигация/карта |
| 112 | `/pastor-series/` | Сервисный / Раздел | `src/pages/pastor-series/index.astro` | 753 | Нет | Хаб/навигация/карта |
| 113 | `/podrostok-za-kadrom/` | Сервисный / Раздел | `src/pages/podrostok-za-kadrom/index.astro` | 10455 | Нет | Хаб/навигация/карта |
| 114 | `/rodosloviye/` | Сервисный / Раздел | `src/pages/rodosloviye/index.astro` | 5972 | Нет | Хаб/навигация/карта |
| 115 | `/updates/` | Сервисный / Раздел | `src/pages/updates/index.astro` | 16180 | Нет | Хаб/навигация/карта |

---

## 2. Очередь приоритетного редакционного аудита (после инвентаризации)

Чтобы не дублировать завершённые проверки (`2026-11-11` E0–E7, `wave4–wave6` по 1 Пет., Иуде, 1 Еноху, Лоусону, «Баптистам России»), последовательность строится от наиболее ответственных и не прошедших глубокого содержательного аудита публикаций:

1. **`/articles/kod-da-vinchi/`** (`src/components/article-pilots/kod-da-vinchi/`) — **ЗАВЕРШЕНО ниже (2026-12-10)**; ранее проверялись только контраст/квиз/a11y/печать, без полной исторической, искусствоведческой и библейской экспертизы.
2. **`/articles/lot-i-sodom/`** (`src/components/article-pilots/lot/`) — **ЗАВЕРШЕНО ниже (2026-12-10)**.
3. **`/articles/krajne-li-isporcheno-serdce/`** (`KrajneBody.astro`) — **ЗАВЕРШЕНО ниже (2026-12-10)**.
4. **`/articles/dzhon-gill-chast-4-ekzeget/`** (`GillPart4ArticleBody.astro`) — **ЗАВЕРШЕНО ниже (2026-12-10)** (`GILL4-01..GILL4-07`; сверх `AQ-10`).
5. **`/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/`** (`HermenevtikaBody.astro`) — открытая строка `MASTER` `GBS-HERMENEUTIKA-TRANSLATION-AND-COPY-QUALITY` (требуется построчная сверка с оригиналом Abner Chou *TMSJ* 27/2, pp. 113–139).
6. **`/articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy/`** (`Rimlyanam7Body.astro`), **`/articles/nebo-sarsekim-jeremiah-39/`** (`nebo-sarsekim-jeremiah-39.mdx`), **`/articles/diotrefy-nashego-vremeni/`**, **`/articles/20-antisovetov-pastoru/`**, серия **`/nagornaya/*`**, серия **`/articles/*serdce*`**.

---

## 3. Исследование №1 · «Код да Винчи»: блестящий триллер или историческая подмена? (`/articles/kod-da-vinchi/`)

**Проверяемый слой:** `src/pages/articles/kod-da-vinchi/index.astro` → `KodDaVinchiMainShell.astro` → `KodDaVinchiArticleBody.astro` (20 компонентов `KodDaVinchiSection*.astro`), `KodDaVinchiArticleHeaderHero.astro`, `KodDaVinchiPageHead.astro`, `KodDaVinchiPostArticle.astro` (на якоре `5427d47bc345c7d4cdccd7a6f28f16ceceed89ef`). Архивный `src/content/articles/kod-da-vinchi.mdx` маршрутом не рендерится и в дефекты не засчитывается (`AQ-01`).

**Что уже учтено и не дублируется:** технические строки из `MASTER_BUG_MATRIX.md` — `GBS-TEXT-CONTRAST-RESIDUAL-BATCH` (`.error-flip-label`, `.ctw-pin-lbl`, `.article-byline__updated`, `.ehrman-label/.ctw-sub`), `GBS-QUIZ-LITERAL-MARKUP` (HTML `<span class="gterm">` в `quiz.questions` q2/q3/q4/q6), `GBS-PRINT-TERMINAL-REGION-HIDES-CONTENT` (34 узла), `GBS-SECTION-HEADING-NAME-POLLUTION` (16/37 заголовков), `GBS-SCRIPTURE-AFFORDANCE-PLACEHOLDER-ONLY` (9 кнопок `.bref`) и `SYS-PUBLICATION-LANGUAGE-OF-PARTS-CONTRACT`.

### 3.1. Краткая оценка качества

Апологетическая и богословская основа статьи **сильная и последовательная**: верно развенчаны мифы о Никейском соборе 325 г., датировке гностических текстов Наг-Хаммади, смешении Кумрана с христианством, «Приорате Сиона» 1956 г., истории «Евангелия от жены Иисуса» (2012–2016) и библейском учении о божественности Христа и каноне. Консервативно-евангельская позиция (Иуд. 3; Ин. 17:17; 1 Ин. 4:3; критика монтанизма позднего Тертуллиана и исторической ошибки Григория I) выдержана точно и уважительно.

Вместе с тем при полной вычитке реального `Body` выявлены **серьёзный композиционный сбой внутри карточки «Ложь №3»**, **проблемная с точки зрения атрибуции и приличий иллюстрация (`Angelo Incarnato`)**, **внутреннее противоречие в датировке Евангелий (`44–96` vs `50–100`)**, **утечки внутреннего редакционного аппарата в сносках и списке источников** (дополнение к действующему корню `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`) и ряд историко-терминологических неточностей.

### 3.2. Существенные проблемы (exact spans)

| № | Локация (`5427d47b`) | Класс проблемы | Суть и доказательство |
|---|---|---|---|
| **KDV-01** | `KodDaVinchiSectionLie3.astro:14–16` | Композиционный сбой / подмена контекста | Внутри `<div class="flip-card-front">` под заголовком **«Миф романа»** (Ложь №3: «Гностические евангелия древнее и достовернее канонических») вставлен целый абзац опровержения **о Кумранских свитках** (`«Аргумент, который сам себя закрывает... К Кумранским свиткам это применимо вдвойне нелепо...»`). Он относится к предыдущему разделу `#sec-qumran`, противоречит карточке «Миф романа» и ломает верстку лицевой стороны flip-карточки. |
| **KDV-02** | `KodDaVinchiSectionLie5.astro:40–44` | Ненадёжная атрибуция / неуместный визуальный источник | В качестве невинного примера «стилистики эпохи Высокого Возрождения» Леонардо приведён рисунок *«Ангел во плоти»* (`Angelo Incarnato`, ок. 1513–1515, показан в кадрированном виде). В искусствоведении атрибуция самому Леонардо спорна (многие исследователи приписывают рисунок ученику Салаи — см. James Grantham Turner, *Eros Visible*, Yale UP, 2017; Carlo Pedretti), а полный лист представляет собой откровенную гомоэротическую пародию на Благовещение. Для евангельского апологетического ресурса использовать этот спорный эскиз как доказательство иконографического канона неудачно и уязвимо. |
| **KDV-03** | `KodDaVinchiSectionDates.astro:12`, `KodDaVinchiSectionCanon.astro:43` vs `KodDaVinchiSectionLie3.astro:31` | Внутреннее противоречие датировок | В «Ключевых датах» и на шкале канона указано: `44–96 — Написание канонических Евангелий и основных книг НЗ` / `Канонические Евангелия: 44–96 г.`, тогда как в `SectionLie3` верно написано `во второй половине I века (примерно 50–100 гг. н.э.)`. Ни один серьёзный евангельский или светский текстолог не датирует канонические Евангелия 44 годом (44–49 гг. иногда относят к Посланию Иакова, 48–51 гг. — к Галатам / 1 Фессалоникийцам, но не Евангелия). |
| **KDV-04** | `KodDaVinchiSectionQumran.astro:62` (сн. 16), `KodDaVinchiSectionFeminine.astro:36` (сн. 8), `KodDaVinchiSectionSummaryTitleAuto.astro:29,36,41,43,46` | Утечка редакционных инструкций (`GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`) | Читатель публично видит внутренние редакторские пометки: сн. 16 («В прежней версии статьи было встроено внешнее BAS-изображение... оно заменено...»); сн. 8 («Для этого пункта достаточно первичных... вторичные сводки здесь не нужны»); источник #3 («Использовать... без слова „плагиат“»); #10 («использовать для проверки... не как богословский авторитет»); #15 («использовать как свидетельства...»); #17 («избегать монолитной формулы „гностики всегда“, точнее: ...»); #20 («но для сильных исторических утверждений предпочтительнее...»). |
| **KDV-05** | `KodDaVinchiSectionLie1.astro:30` | Неточная патристическая атрибуция | Утверждение «Апостол Филипп, умерший около 80 года н.э., его не писал» подаёт ок. 80 г. н.э. как твёрдо установленную дату смерти именно апостола из Двенадцати. Однако уже у Поликрата Эфесского и Папия (переданных у Евсевия, *Церковная история* III.31.3; III.39.9) происходит раннее смешение апостола Филиппа с евангелистом Филиппом из Деян. 21:8–9, а детали смерти в Иераполе зависят от позднейших *Деяний Филиппа* (IV в.). |
| **KDV-06** | `KodDaVinchiSectionErrors.astro:75, 80` | Терминологические неточности | (а) Барт Эрман назван «агностик-атеист, профессор раннего христианства»; в 2004 г. при выходе *Truth and Fiction in The Da Vinci Code* он был заведующим кафедрой религиоведения (Chair of Religious Studies) UNC-Chapel Hill и публично позиционировал себя как **агностик** (формула «agnostic atheist» получила распространение позже). (б) *Opus Dei* назван «мирской прелатурой» — в каноническом праве Католической церкви это **персональная прелатура** (*praelatura personalis*, учреждена в 1982 г. *Ut sit*), объединяющая мирян и белое духовенство без монахов. |
| **KDV-07** | `KodDaVinchiSectionLie6.astro:28` vs `SummaryTitleAuto.astro:47` | Разночтение официальной цитаты | В тексте: `«Étude et entraide des membres»` (ед. ч., без апострофа); в источнике #21 и официальном тексте *Journal Officiel* (20 juillet 1956, no. 167): `études et entr’aide des membres` (мн. ч. и `entr’aide`). |
| **KDV-08** | `KodDaVinchiSection*` (сквозная нумерация сносок) | Пропущенные маркеры сносок | В тексте отсутствуют маркеры `fn-marker` для источников **3** (*Baigent & Leigh v Random House*), **10** (Барт Эрман — цитата в `SectionErrors` без сноски 10) и **22** (каталог BnF по *Dossiers secrets* / Плантару — упомянут словами в сн. 21 без маркера 22). Читатель перескакивает 2→4, 9→11, 21→23. |
| **KDV-09** | `KodDaVinchiArticleHeaderHero.astro:15`, `KodDaVinchiPageHead.astro:40, 88`, `KodDaVinchiSectionPhenomenon.astro:18` vs `SectionIntro.astro:11` | Метаданные и счётчики | (а) В шапке указано `⏱ 30 мин` и `Обн. 9 мая 2026`, но в JSON-LD/OG `dateModified` стоит `2026-07-09T02:34:58+03:00` (июль против мая); суммарный объём видимого текста `KodDaVinchiSection*` (включая тултипы сносок и список источников) составляет **6 633 слова** (~4 200 слов основного текста, что ближе к 20–24 мин чтения). (б) `SectionIntro` и источник #1 пишут «более чем на 40 языков», а `stat-card` в `SectionPhenomenon` — ровно `44` (реальная цифра 44 подтверждается до 2009 г., сейчас переводов больше; нужно согласовать формулу). (в) Нет пометки `[...]` при обрыве начала стихов (1 Тим. 6:20 без «О, Тимофей!»; Гал. 1:8 без «Но»; Рим. 9:5 без «от них и отцы... и, аминь»; 1 Ин. 4:3 без «а»). |

### 3.3. Подтверждения и первоисточники

| Тезис статьи | Статус | Источник, точное издание, опора | Подтверждённая цитата / сверка |
|---|---|---|---|
| Заявление Брауна «99%» (CNN, 25.05.2003) и «Absolutely all of it» (NBC Today, 09.06.2003) | **CONFIRMED** | CNN Sunday Morning transcript (25 May 2003, Martin Savidge); NBC Today Show (9 June 2003, Matt Lauer) | На CNN: *«99 percent of it is true... Robert Langdon, and all of his action is fictionalized. But the background is all true.»* На Today Show: *«Absolutely all of it.»* |
| *The Da Vinci Code* (2003): >80–85 млн экз., ~44 языка (на 2009 г.), 14 нед. NYT #1, фильм $760 млн | **CONFIRMED** | Penguin Random House catalog; Britannica / Doubleday (2003–2009); Box Office Mojo | Цифра 80 млн и 44 языка соответствует издательским данным 2009 г.; >85 млн — актуальным карточкам Vintage/PRH. |
| Связь схемы с *Holy Blood, Holy Grail* (1982) и отказ от слова «плагиат» | **CONFIRMED** | *Baigent & Leigh v The Random House Group Ltd*, High Court (7 Apr 2006) & Court of Appeal (28 Mar 2007) | Иск отклонён: суды подтвердили заимствование общих исторических гипотез (*conjecture*), не защищаемых авторским правом. |
| «Евангелие от Филиппа»: коптский текст II–III/IV вв., греческое заимствование `κοινωνός`, не доказывает брак; не «арамейские учёные» | **CONFIRMED** | Nag Hammadi Codex II,3 (Cairo Coptic Museum); NASSCAL *e-Clavis*; Ben Witherington III, *The Gospel Code* (2004); B. Ehrman (2004) | Язык рукописи — сахидский диалект коптского; термин *koinōnos* — греческий («спутник/сообщник»), а не арамейский «супруг». |
| «Евангелие от жены Иисуса» (2012–2016) — современная подделка | **CONFIRMED** | Ariel Sabar, *The Atlantic* (15 June 2016) & *Veritas* (Doubleday, 2020); заявление Karen King (16 June 2016) | Провенанс прослежен к Вальтеру Фрицу; Сама Кинг признала перевес в сторону подделки. |
| Свидетельство женщин в I в. (Флавий, Ориген) и критерий затруднения (Ин. 20:17–18) | **CONFIRMED** | Josephus, *Antiquitates Judaicae* IV.8.15 (IV.219); Origen, *Contra Celsum* II.55 | Флавий прямо запрещает принимать свидетельство женщин в суде; Цельс высмеивал христиан за «истеричную женщину» у гробницы. |
| Гомилия 33 Григория Великого (591 г.), литургические решения Павла VI (1969) и Франциска (2016) | **CONFIRMED** | Gregory I, *Homiliae in Evangelia*, Hom. 33 (*PL* 76, cols. 1238–1246); *Calendarium Romanum* (1969); Декрет *Apostolorum Apostola* (подписан 03.06.2016, обнародован 10.06.2016) | Отождествление Магдалины с грешницей Лк. 7 и Марией Вифанской восходит к Hom. 33 (591 г.); 1969 и 2016 гг. подтверждены документами Ватикана. |
| Первый Никейский собор (325 г.) не утверждал канон Библии | **CONFIRMED** | *Canons of the First Council of Nicaea* (20 канонов, 325 г.) | Ни в одном из 20 дошедших канонов Никеи нет перечня библейских книг; собор разбирал арианский спор и пасхалию/дисциплину. |
| 50 копий Писания Константина у Евсевия — тиражирование, а не редакция канона | **CONFIRMED** | Eusebius of Caesarea, *Vita Constantini* IV.36–37 (ок. 331 г.) | Император заказывает 50 разборчивых пергаментных списков существующих Писаний для новых константинопольских церквей. |
| Цитата Брауна о «более 80 евангелий» (гл. 55) против реального числа ~40–50 | **CONFIRMED** | Dan Brown, *The Da Vinci Code* (2003), Ch. 55 (речь Тибинга); NASSCAL *e-Clavis* / B. Ehrman (2004) | В гл. 55 Тибинг заявляет о «более чем восьмидесяти евангелиях»; научные каталоги знают несколько десятков разножанровых текстов. |
| Мураториев фрагмент (ок. 170–200, кодекс VIII в.), Ириней (*Adv. Haer.* III.11.8, ок. 180), Афанасий (*Ep. 39*, 367), Иустин (*1 Apol.* 67, ок. 150) | **CONFIRMED** | Biblioteca Ambrosiana Cod. J 101 sup.; Irenaeus *AH* III.11.8; Athanasius *Ep. Fest.* 39; Justin *1 Apol.* 67 | Все четыре свидетельства дошли и подтверждают раннее четырёхчастное Евангелие, воскресное собрание и 27 книг в 367 г. |
| Цитата Барта Эрмана о «сотнях исследователей НЗ» | **CONFIRMED** | Bart D. Ehrman, *Truth and Fiction in The Da Vinci Code* (Oxford University Press, 2004), Intro | Дословно: *«Of the hundreds of professional New Testament scholars whom I personally know, there is not a single one, to my knowledge, who finds the claims of the book to be historically credible.»* |
| Кумранские свитки (1947) vs Наг-Хаммади (1945) | **CONFIRMED** | Great Isaiah Scroll (1QIsaᵃ, Shrine of the Book); NHC Codex II p. 51 | Кумран — иудейские тексты II в. до н.э. – I в. н.э. без Иисуса; Наг-Хаммади — коптские гностические кодексы IV в. (сочинения II–IV вв.). |
| Регистрация «Приората Сиона» во Франции (1956) и *Dossiers secrets* | **CONFIRMED** | *Journal Officiel de la République Française*, 20 juillet 1956, no. 167 (déclaration 25 juin 1956, Annemasse); BnF notices `cb331679084`, `cb12596734v` | Уставная цель: *«études et entr’aide des membres»* (жилищно-просветительская ассоциация Пьера Плантара в Аннемасе). |
| Поликарп о Маркионе («перворождённый сатаны») | **CONFIRMED** | Irenaeus, *Adv. Haer.* III.3.4; Eusebius, *HE* IV.14.7 | Поликарп в Риме ответил Маркиону: *«Ἐπιγινώσκω τὸν πρωτότοκον τοῦ Σατανᾶ»*. |
| 19 стихов Синодального перевода (`public-domain-russyn.json`) | **CONFIRMED** (с мелкими пропусками начала без `[...]`) | `/tmp/gb-audit/data/bible/public-domain-russyn.json` | Текст всех 19 стихов (Ин. 1:1, 14; 20:28; 17:17; Кол. 2:8–9; Рим. 9:5; Тит. 2:13; Евр. 1:8; Гал. 1:8; 3:28; 1 Тим. 6:20; 2 Тим. 4:3; Мф. 5:17; 19:12; 24:35; Иер. 16:2; Быт. 1:31; 1 Ин. 4:3; 2 Ин. 1:7; 1 Кор. 6:19) верный; в 4 случаях опущены зачины без отточия. |
| Авторство Леонардо для рисунка *Angelo Incarnato* как «стилистики Высокого Возрождения» | **NOT VERIFIED / DISPUTED** | J. G. Turner, *Eros Visible* (Yale UP, 2017); C. Nicholl, *Leonardo da Vinci* | Атрибуция Леонардо спорна (многие считают работой Салаи); полный лист — эротическая карикатура, не иконографическая параллель Иоанну. |
| Смерть апостола Филиппа именно «около 80 года н.э.» | **PROBABLE / CONFLATED TRADITION** | Polycrates apud Eusebius *HE* III.31.3; *Acts of Philip* (IV в.) | Поздняя церковная оценка, осложнённая ранним смешением апостола Филиппа с диаконом Филиппом в Иераполе. |

### 3.4. Конкретные предложения по улучшению

1. **Убрать паразитный абзац про Кумран из лицевой стороны карточки в `KodDaVinchiSectionLie3.astro:14–16`** и перенести его в `KodDaVinchiSectionQumran.astro` (после `warn-box` или парных фигур, где он логически завершает тему Кумрана).
2. **Заменить иллюстрацию `Angelo Incarnato` в `KodDaVinchiSectionLie5.astro:40–44`** на бесспорный образец стиля Леонардо — например, «Мадонну в скалах» (ангел, Лувр/Лондон) или подготовительный этюд Леонардо к «Тайной вечере» / «Благовещению» (Уффици), убрав тем самым и спорную атрибуцию, и эротический подтекст.
3. **Унифицировать хронологию написания Евангелий (`50–100 гг.` или `ок. 50–95 гг.`)** между `SectionDates.astro`, `SectionCanon.astro` (`ctw-bar`) и `SectionLie3.astro`, убрав необъяснимый `44` год из строки о Евангелиях.
4. **Очистить сноски и список источников от внутренних редакционных инструкций (`GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`):** переписать сн. 8, сн. 16 и источники #3, #10, #15, #17, #20 как нейтральные библиографические аннотации для читателя; восстановить маркеры сносок `3`, `10`, `22` в основном тексте (или перенумеровать сквозно).
5. **Уточнить формулировки фактов:**
   - По апостолу Филиппу (`SectionLie1:30`): заменить «умерший около 80 года н.э.» на «живший в I веке».
   - По Барту Эрману (`SectionErrors:75`): «агностик, профессор и заведующий кафедрой религиоведения Университета Северной Каролины в 2004 г.».
   - По *Opus Dei* (`SectionErrors:80`): «персональная прелатура» вместо «мирская прелатура».
   - По уставу Приората (`SectionLie6:28`): привести французскую формулу в точное соответствие с *Journal Officiel* (`«études et entr’aide des membres»`).
   - Проставить `[...]` в 4 неполных стихах и согласовать `Обн.` (май vs июль), `44` vs `>40` языков и время чтения (`⏱ ~22–25 мин` без сносок / `30 мин` с учётом аппарата — пояснить или пересчитать по единому алгоритму сайта).

### 3.5. Образцы исправленных фрагментов (ориентир для будущей правки Product)

**А. `KodDaVinchiSectionLie3.astro` (восстановление чистоты карточки «Миф романа»):**
```html
<div class="flip-card-front">
  <div>
    <h3>Миф романа</h3>
    <p>Гностические евангелия якобы древнее и ближе к «реальному Иисусу», а канонические позднее отредактированы церковной властью.</p>
  </div>
</div>
```
*(Абзац «Аргумент, который сам себя закрывает...» перенести в `KodDaVinchiSectionQumran.astro` после `<div class="warn-box">...</div>`.)*

**Б. `KodDaVinchiSectionErrors.astro` (атрибуция Эрмана и статус Opus Dei):**
```html
<div class="ehrman-attribution"> — Барт Эрман, светский исследователь раннего христианства (агностик), профессор Университета Северной Каролины (<em>Truth and Fiction in The Da Vinci Code</em>, 2004)</div>
...
<div class="opusdei-note">
  <strong>Показательный анахронизм.</strong> В романе действует монах-альбинос Сайлас из католической организации <em>Opus Dei</em>. Исторический факт: в <em>Opus Dei</em> <strong>вообще нет монахов</strong> — это персональная прелатура, объединяющая мирян и белое духовенство. Если Браун не проверил устройство современной организации, существующей сегодня, стоит ли принимать на веру его «факты» о Никейском соборе 325 года?
</div>
```

**В. `KodDaVinchiSectionSummaryTitleAuto.astro` (примеры очистки источников #10 и #17 от инструкций агенту):**
```html
<li data-num="10">Bart D. Ehrman, <em>Truth and Fiction in The Da Vinci Code</em> (Oxford University Press, 2004) — светский историко-критический разбор популярных утверждений романа.</li>
...
<li data-num="17">По гностическим школам II–IV вв.: NASSCAL <em>e-Clavis</em>; Bentley Layton, <em>The Gnostic Scriptures</em>; Ириней Лионский (<em>Против ересей</em>) — различие валентинианских, сифианских и родственных течений.</li>
```

### 3.6. Открытые вопросы

1. Какой бесспорный образ кисти Леонардо владелец предпочтёт поставить вместо *Angelo Incarnato* в `KodDaVinchiSectionLie5.astro` (например, эскиз ангела к «Мадонне в скалах» или копию/этюд учеников к «Тайной вечере»)?
2. Какая дата последнего содержательного обновления истинна для этой статьи: `9 мая 2026` (в видимом `header.article-header`) или `9 июля 2026` (в `article:modified_time` / JSON-LD)?
3. Каким единым правилом рассчитывается `⏱ 30 мин` на страницах с интерактивными сносками и тестом (только проза ~21 мин vs вся страница с аппаратом ~30 мин)?

---

## 4. Исследование №2 · «Лот: праведник у ворот Содома» (`/articles/lot-i-sodom/`)

**Проверяемый слой:** `src/pages/articles/lot-i-sodom/index.astro` → `LotArticleBody.astro` (`LotSectionOrientation.astro`, `LotFamilyDiagram.astro`, `LotSectionChoiceAndRescue.astro`, `LotJourneyDiagram.astro`, `LotSectionSodom.astro`, `LotSectionAftermath.astro`, `LotSectionArchaeology.astro`, `LotSectionReading.astro`, `LotSectionQuiz.astro`, `LotSectionSources.astro`), `LotPageHead.astro`, `lotFigures.ts`, `lotQuiz.ts` (на якоре `5427d47bc345c7d4cdccd7a6f28f16ceceed89ef`). Сверка согласованности с картой: `src/components/karty/avraam/AvraamMap.astro`.

**Примечание о дедупликации:** предыдущие записи по маршруту (`2026-08-09`–`2026-08-11`) касались исключительно SEO/JSON-LD, human-reachability, мобильной шапки и Chrome/WebKit-контракта. Содержательная экзегетическая и археологическая экспертиза ранее не проводилась.

### 4.1. Краткая оценка качества

Статья **высокого богословского, экзегетического и научного уровня**. Она не нуждается в переписывании: автор последовательно удерживает каноническое напряжение между реальными компромиссами Лота (Быт. 13–14; 19) и троекратной характеристикой «праведный» во 2 Пет. 2:7–8; не сводит грех Содома к «негостеприимству»; избегает оправдания поступка Лота с дочерьми; корректно различает библейский текст, полевую археологию (Баб-эд-Дра, Нумейра) и византийскую традицию памяти (Дейр-Айн-Абата, 606/691 гг., карта Мадабы); честно отражает официальный отзыв статьи Bunch et al. (2021) о воздушном взрыве над Талл-эль-Хаммамом (24 апреля 2025 г.), согласуясь с `AvraamMap.astro`. Машинный ритм почти отсутствует (лишь 13 антитез `не X, а Y` на ~5 035 слов прозы; `⏱ 28 мин` адекватно объёму).

### 4.2. Существенные проблемы и замечания (exact spans)

| № | Локация (`5427d47b`) | Класс | Суть и доказательство |
|---|---|---|---|
| **LOT-01** | `LotSectionSources.astro:49, 58, 67` | Остаточная редакционная лексика (`GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`, мягкий случай) | В аннотациях источников сохранились повелительные заметки из исследовательского черновика: #7 («Использовать для проверки физики предполагаемого воздушного взрыва, а не как аргумент...»); #8 («Использовать как источник позднеантичной традиции, а не как прямое доказательство Быт 19»); #10 («Проверка синтаксиса и повествовательных деталей Быт 19 без превращения комментария в первичный источник»). В #2–#4 тон уже выправлен в описательный. |
| **LOT-02** | `LotSectionSources.astro:30, 62–72` + `LotPageHead.astro:49` | Неполные выходные данные и отсутствие сносок в тексте | В #4 (`Chesson, Schaub, Rast`) отсутствуют издатель и год (`Eisenbrauns, 2020`); в #9–#11 отсутствуют издатели и годы (`Word, 1994`; `Eerdmans, 1995`; `Broadman & Holman, 2005`). Кроме того, при включённом `footnotes: { enabled: true }` (`LotPageHead.astro:49`) в теле статьи нет ни одного маркера сноски (`fn-marker`), связывающего утверждения `LotSectionArchaeology` со списком #2–#8. |
| **LOT-03** | `LotSectionSodom.astro:122`, `LotSectionAftermath.astro:10`, `LotSectionArchaeology.astro`, `LotJourneyDiagram.astro` | Расхождение топонима с Синодальным переводом и отсутствие точек в сокращениях | Везде используется транслитерация **«Цоар»**, тогда как в Синодальном переводе (Быт. 13:10; 19:22–23, 30) этот город назван **«Сигор»** — читателю ни разу не дана поясняющая связка `Цоар (Сигор)`. Все книжные сокращения даны без точек (`Быт 13`, `2 Пет 2:6–9`, `Иез 16`, `Втор 2`, `Руф 4:13–22`, `Матф 1:5`), что расходится с традицией проекта (`Быт. 13`, `Мф. 1:5`, `2 Пет. 2:6–9`). |
| **LOT-04** | `LotSectionOrientation.astro:71`, `LotSectionAftermath.astro:100`, `LotSectionReading.astro:57` | Грамматическое согласование сокращения «2 Пет» | Конструкции `«2 Пет не переписывает Бытие — он даёт...»` и `«2 Пет использует...»` трактуют аббревиатуру в мужском роде вместо «2-е Послание Петра» (ср. род) или «апостол Пётр во 2 Пет. ...». |
| **LOT-05** | `LotSectionSodom.astro:65` | Краткость пояснения к Иуд. 7 | Справедливо отмечено, что детали `σάρξ ἑτέρα` («ходили за иною плотию») обсуждаются, но полезно одной фразой показать, почему формула в любом случае исключает сведение греха Содома к «негостеприимству» (она обозначает нарушение установленных Богом границ половой/телесной природы). |

### 4.3. Подтверждения и первоисточники

| Тезис / источник статьи | Статус | Первоисточник / издание | Сверка |
|---|---|---|---|
| «Апостол Пётр всё же трижды связывает с ним слово „праведный“» (2 Пет. 2:7–8) | **CONFIRMED** | Синодальный текст (`public-domain-russyn.json`, `2PE 2:7–8`) | В 2:7–8 слово действительно звучит трижды: *«праведного Лота»* (v. 7, `δίκαιον`), *«сей праведник»* (v. 8, `ὁ δίκαιος`), *«в праведной душе»* (v. 8, `ψυχὴν δικαίαν`). |
| Короткие библейские цитаты: «злых и весьма грешных пред Господом», «ходили за иною плотию», «сынам Лотовым», «вспоминайте жену Лотову», «он медлил» | **CONFIRMED** | Синодальный перевод (`GEN 13:13`; `GEN 19:16`; `DEU 2:9, 19`; `EZK 16:49–50`; `LUK 17:32`; `JUD 1:7`) | Смысловые и точные цитаты соответствуют Синодальному тексту без подмен и смешения переводов. |
| Отзыв статьи Bunch et al. (2021) о воздушном взрыве над Tall el-Hammam 24 апреля 2025 г. | **CONFIRMED** | *Scientific Reports* 15, 14291 (24 Apr 2025), `doi:10.1038/s41598-025-99265-5` | Официальное уведомление об отзыве прямо ссылается на Jaret & Harris (2022) и Boslough & Bruno (2025), отмечая ошибки методологии, минералогии/геохимии и сопоставления с Тунгусским событием. |
| Критика физики взрыва и минералогических выводов по Tall el-Hammam | **CONFIRMED** | S. J. Jaret, R. Scott Harris, *Sci. Rep.* 12 (2022), 5189; Mark Boslough, Andy Bruno, *Sci. Rep.* 15 (22 Apr 2025), 13869 (`s41598-025-98362-9`) | Обе статьи опубликованы в *Scientific Reports*; точные номера, годы и выводы соответствуют указанным в статье и списке источников. |
| Баб-эд-Дра и Нумейра (EDSP, ранняя бронза) | **CONFIRMED** | W. E. Rast & R. T. Schaub, *Bâb edh-Dhrâ‘: Excavations at the Town Site (1975–1981)* (Eisenbrauns, 2003); M. Chesson, R. T. Schaub, W. Rast, *Numayra: Excavations at the Early Bronze Age Townsite in Jordan, 1977–1983* (Eisenbrauns, 2020) | Оба тома итоговых отчётов EDSP подтверждены каталогом Harvard White Levy Program; верно указано, что они документируют поселения ранней бронзы и сами по себе не доказывают тождество с Содомом. |
| Византийское святилище Лота в Deir ‘Ain ‘Abata, мозаики 606 и 691 гг., карта Мадабы | **CONFIRMED** | UNESCO Tentative List Ref. 1551 (*The Sanctuary of Agios Lot, At Deir ‘Ain ‘Abata*, Jordan, 18.06.2001) | В досье ЮНЕСКО прямо указаны карта Мадабы VI в., базилика над пещерой, греческие мозаичные надписи с датами **апреля 606 г.** и **мая 691 г.** и привязка к Сафи (Зоаре). |
| Комментарии на Бытие: Gordon J. Wenham (*WBC* 2), Victor P. Hamilton (*NICOT*), Kenneth A. Mathews (*NAC* 1b) | **CONFIRMED** | Wenham (*Word*, 1994); Hamilton (*Eerdmans*, 1995); Mathews (*Broadman & Holman*, 2005) | Все три издания, тома и охват глав (Быт. 16–50; 18–50; 11:27–50:26) подлинные и авторитетные. |
| Согласованность с картой `/karty/avraam/` по Tall el-Hammam | **CONFIRMED** | `src/components/karty/avraam/AvraamMap.astro:67, 106` | `AvraamMap.astro` уже содержит ту же оговорку об отзыве от 24.04.2025, что и `LotSectionArchaeology.astro` — расхождения между статьёй и картой нет. |

### 4.4. Конкретные предложения по улучшению

1. Заменить императивные аннотации в `LotSectionSources.astro` (#7, #8, #10) на нейтральные читательские описания.
2. Дополнить выходные данные в #4 (`Eisenbrauns, 2020`), #9 (`Word, 1994`), #10 (`Eerdmans, 1995`), #11 (`Broadman & Holman, 2005`); при желании добавить `fn-marker` сноски в `LotSectionArchaeology.astro` для #2–#8 (или отключить `footnotes.enabled` в `LotPageHead.astro`).
3. При первом упоминании «Цоара» (`LotSectionSodom.astro:122` и `LotJourneyDiagram.astro`) указать в скобках Синодальную форму `(в Синодальном переводе — Сигор)`, а книжные сокращения привести к единой пунктуации с точками (`Быт. 13`, `2 Пет. 2:6–9`, `Мф. 1:5`).
4. Исправить согласование «2 Пет» (`2-е Послание Петра` / `апостол Пётр во 2 Пет.`) в `LotSectionOrientation.astro:71`, `LotSectionAftermath.astro:100`, `LotSectionReading.astro:57`.

### 4.5. Образцы исправленных фрагментов

**А. `LotSectionOrientation.astro:71`:**
> «Второе послание Петра не переписывает Бытие — оно задаёт каноническую рамку, в которой слабости Лота нельзя использовать как доказательство того, что он тайно принадлежал Содому сердцем.»

**Б. `LotSectionSodom.astro:122`:**
> «После выхода Лот боится бежать в горы и просит разрешить ему укрыться в маленьком городе — Цоаре (в Синодальном переводе — Сигоре).»

**В. `LotSectionSources.astro` (#7 и #8):**
> «7. **Mark Boslough, Andy Bruno.** ... *Scientific Reports* 15 (2025), 13869. Физический разбор тунгусских аналогий и ударных волн, показавший несостоятельность гипотезы космического воздушного взрыва над Талл-эль-Хаммамом.»
> «8. **Department of Antiquities of Jordan / UNESCO World Heritage Centre.** ... Свидетельство позднеантичной паломнической традиции, связывавшей район Сафи (Зоары) с памятью о Лоте.»

### 4.6. Открытые вопросы

1. Следует ли унифицировать сокращения библейских книг без точек (`Быт 13`) во всём семействе новых пилотов или привести `lot/` к традиционному синодальному виду с точками (`Быт. 13`)?
2. Нужно ли расставить в `LotSectionArchaeology.astro` реальные `.fn-marker` к списку #2–#8, чтобы задействовать включённый в `LotPageHead.astro` модуль сносок?

---

## 5. Исследование №3 · «Крайне ли испорчено сердце верующего?» (`/articles/krajne-li-isporcheno-serdce/`)

**Проверяемый слой:** `src/pages/articles/krajne-li-isporcheno-serdce/index.astro` → `KrajneBody.astro` (586 строк, ~8 684 слова очищенной прозы без `gtip`/`tooltip`) и `KrajnePageHead.astro` (773 строки) (на якоре `5427d47bc345c7d4cdccd7a6f28f16ceceed89ef`). Архивный `src/content/articles/krajne-li-isporcheno-serdce.mdx` маршрутом не рендерится; проверены перекрёстные ссылки из `/articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy/` и `src/components/article-pilots/_shared/heartSeriesData.ts`.

**Что уже учтено и не дублируется:** технические строки из `MASTER_BUG_MATRIX.md` — `SYS-FOOTNOTE-MARKER-INTERACTIVITY` (интерактивность `.fn-marker`), `GBS-QUIZ-LITERAL-MARKUP` (58 HTML-тегов в JSON-конфиге теста в `KrajnePageHead.astro`), `GBS-TEXT-CONTRAST-RESIDUAL-BATCH`, отсутствие `type="button"` на `.faq-accordion__q` (`KrajneBody.astro:389, 398, 407`), print hidden follower nodes и swipe-паритет.

### 5.1. Краткая оценка качества

По богословскому строю, экзегетической точности в ВЗ/НЗ и пастырской взвешенности статья **сильная и цельная**. Автор удерживает исторический контекст Иеремии 17 (после Кархемиша 605 г. до н. э., кризисы 597 и 587/586 гг. до н. э., обличение народа завета с «религиозными формами»), даёт точную лексическую и текстологическую опору по MT (`שָׁמִיר`, `לוּחַ לִבָּם`, `קַרְנוֹת מִזְבְּחוֹתֵיכֶם`, `עָקֹב` / игра с `יַעֲקֹב`, `אָנֻשׁ`) и LXX (`Βαθεῖα ἡ καρδία... καὶ ἄνθρωπός ἐστιν, καὶ τίς γνώσεται αὐτόν;` — корректно отмечая консонантную омографию `אנש` *ʾānûš* vs *ʾĕnôš*), проводит строгий заветный переход к новому сердцу (Втор. 30:6; Иер. 24:7; 31:33; 32:39; Иез. 36:26; Евр. 8:8–12; 10:16–17) и удерживает реформатское различение между **господствующим** и **остаточным** грехом (*simul iustus et peccator*), избегая как перфекционизма, так и антиномизма/манихейства (отсылка к Еккл. 7:29 и Бостону). Пастырское предостережение о «меланхолии как болезни, а не неверии» (Тимоти Роджерс, 1691) и обращение ко Христу (Мф. 9:12; 12:20) удачно уравновешивают диагноз.

Однако при полной проверке 40 сносок и всех цитат по первоисточникам обнаружены **две подтверждённые ошибки атрибуции у Джона Оуэна** (в одной из которых смысловой аргумент статьи построен на ошибочном переводе *indwelling* как «оскверняющая сила»), **путаница номеров параграфов с номерами страниц у Германа Бавинка**, **повторённый заголовок «Третья ошибка» подряд**, **пустой библиографический блок «Римлянам 7–8»**, **хаотичная сквозная нумерация сносок**, **усечённая нерабочая Wayback-ссылка у Кларксона** и ряд точечных библиографических/метаданных несогласованностей. Стилистически проза добротная, но содержит **60** антитез `не X, а Y` (включая до 3 подряд в одной смысловой связке), которые при редакционной полировке полезно местами разнообразить без потери ясности.

### 5.2. Подтверждённые проблемы и замечания (exact spans)

| № | Локация (`5427d47b`) | Класс проблемы | Суть и доказательство |
|---|---|---|---|
| **KIS-01** | `KrajneBody.astro:176` (сн. 13, `data-note-id="krajne-owen-indwelling-sin-daily-labor"`) | Противоречие атрибуции + смысловая ошибка перевода первоисточника | В основном тексте цитата вводится как взятая из *Of Indwelling Sin in Believers*, тогда как сноска 13 указывает *Of the Mortification of Sin in Believers*, Ch. 2. Сверка с оригиналом подтверждает правоту сноски: в *Of the Mortification of Sin in Believers* (1656), Ch. 2, Rule I (*Works*, Vol. 6, p. 9; CCEL `mort.i.v`) Оуэн пишет: *«The choicest believers, who are assuredly freed from the condemning power of sin, ought yet to make it their business all their days to mortify the **indwelling** power of sin»*. В русском переводе слово **«indwelling»** («живущая внутри») подменено словом **«оскверняющей»**, а следующая фраза (`L176`) строит на этой подмене тезис: *«Ключевое слово — „оскверняющая сила“»*. |
| **KIS-02** | `KrajneBody.astro:292` (сн. 26) | Неверная атрибуция первоисточника | Цитата *«Я не понимаю, как человек может быть истинно верующим, если грех не является для него величайшим бременем, скорбью и мукой»* приписана в сн. 26 трактату *Of Indwelling Sin in Believers* (*Works*, Vol. 6). В действительности это дословная цитата из другого трактата Джона Оуэна — ***Phronēma tou Pneumatos, or, The Grace and Duty of Being Spiritually Minded* (1681), Part I, Ch. 6** (*Works*, Vol. 7, pp. 333–334; CCEL `spirituallyminded.i.v.vi`): *«...I do not understand how a man can be a sincere believer, unto whom sin is not the greatest burden and sorrow»* / *«He is no true believer unto whom sin is not the greatest burden, sorrow, and trouble»*. |
| **KIS-03** | `KrajneBody.astro:311, 359` | Путаница номеров разделов со страницами у Бавинка | И в «Использованных источниках» (`L311`), и в «Рекомендуемой литературе» (`L359`) указано `Bavinck H. Reformed Dogmatics. Vol. 4: Holy Spirit, Church, and New Creation. Baker Academic, 2008. Pp. 477–480 — освящение...`. В издании Baker Academic (2008, Vol. 4) §53 «Освящение и стойкость» занимает **pp. 227–281** (конкретно **pp. 247–253**), тогда как `477–480` — это сквозные **номера параграфов (`#477–#480`)**, а страницы 477–480 в Vol. 4 относятся к экклезиологии/таинствам (§58–59). Кроме того, в тексте (`L217`) имя Бавинка не снабжено сноской. |
| **KIS-04** | `KrajneBody.astro:216, 218` | Композиционно-редакционная ошибка | В разделе VIII подряд идут два заголовка **`<strong>Третья ошибка</strong>`**: `L216` («использовать Рим. 8:1... как анестезию совести») и `L218` («прочитать „сердце крайне лукаво“ так, будто зло есть подлинная природа человека»). Второй абзац (`L218`) должен быть **`Четвёртая ошибка`**. |
| **KIS-05** | `KrajneBody.astro:365–368` | Незаполненный библиографический блок на опубликованной странице | В `#literatura` заголовок `<h3 class="reading-list__group-title">Римлянам 7–8</h3>` сопровождается полностью **пустым `<ul class="reading-list__items"></ul>`**. При этом в разделе V (`L170`) уже разобраны Douglas Moo, Thomas Schreiner, N. T. Wright, D. Martyn Lloyd-Jones и Jay Street (*TMSJ* 30/2, Fall 2019, pp. 277–302), из которых в `#literatura` не включён ни один. |
| **KIS-06** | `KrajneBody.astro` (все 40 `.fn-marker`) + `L74` | Хаотичная нумерация сносок и битая ссылка Wayback | Сноски идут по тексту в порядке: `1, 27, 36, 2, 3, 4, 5, 6, 11, 12, 8, 9, 10, 7, 28, 29, 13, 37, 38, 15, 16, 17, 18, 19, 14, 30, 31, 32, 22, 23, 25, 21, 24, 33, 34, 35, 39, 40, 20, 26` (скачки вызваны позднейшими вставками 27, 36, 28–29, 37–38, 30–32 и др. без перенумерации). В сн. 36 (`L74`, Д. Кларксон) ссылка ведёт на усечённый битый префикс Wayback Machine `https://web.archive.org/web/2/https://www.digitalpuritan.net/...` (нужно заменить на рабочий текст Monergism `https://www.monergism.com/soul-idolatry-excludes-men-out-heaven` или точный архивный снимок). |
| **KIS-07** | `KrajneBody.astro:95, 314, 317` | Библиографические неточности | (а) В `L317` указана проповедь `Spurgeon C.H. Sermon 1911: Hideous Discovery. MTP Vol. 32. 1886`, которая ни разу не цитируется и не упоминается в тексте или сносках (цитируется только Sermon 1241). (б) В сн. 5 (`L95`) и `L314` комментарий Кейля на Иеремию датирован `1866` (это год первых томов серии Кейля–Делича); сам комментарий К. Ф. Кейля на Иеремию вышел по-немецки в **1872 г.**, а английский перевод T&T Clark — в **1873–1874 гг.** (и автором тома по Иеремии является один C. F. Keil внутри серии Keil & Delitzsch). (в) Дубль Оуэна *Of Indwelling Sin* в `p.sources` (`L304` `ch. 1` и `L326` `Ch. 1–2`). |
| **KIS-08** | `KrajneBody.astro:495`, `KrajnePageHead.astro:40, 88, 297` | Диссонанс дат и счётчиков | (а) В `#читайте-также` (`L495`) статья `/articles/kod-da-vinchi/` помечена устаревшим `Март 2025` (фактическая публикация `1 апреля 2026`, обновление май/июль 2026). (б) В `KrajneBody.astro:48` и `KrajnePageHead.astro:88` даты обновления `4 июня 2026` vs `2026-07-09`; `wordCount: 8162` в `KrajnePageHead.astro:297` против ~8 684 слов очищенной прозы (при ~41 мин чтения). |

### 5.3. Подтверждения и первоисточники

| Тезис / цитата статьи | Статус | Источник, точное издание | Сверка |
|---|---|---|---|
| 28 цитат Синодального перевода (`Иер. 17:1–2, 5, 7, 9–10; 15:18; 24:7; 30:12; 31:33; 32:39`, `Иез. 36:26`, `Втор. 30:6`, `Пс. 138:23–24`, `Притч. 4:23`, `Мих. 1:9`, `Еккл. 7:29`, `Ис. 42:3`, `Мф. 9:12; 12:20`, `Рим. 7:15; 8:1, 13, 33–34`, `Гал. 5:17`, `1 Кор. 4:4`) | **CONFIRMED** | `/tmp/gb-audit/data/bible/public-domain-russyn.json` | Проверены все ключевые стихи (кроме единичной орфографической вариации `своею опорою` — точно; `Пс. 138` по русской нумерации верно отмечен как `139` в скобках). |
| Исторический фон Иер. 17 (Кархемиш 605, депортация 597, падение 587/586) и еврейские лексемы `שָׁמִיר`, `לוּחַ לִבָּם`, `עָקֹב`/`יַעֲקֹב`, `אָנֻשׁ` | **CONFIRMED** | *HALOT* (Brill, 1994–2000), p. 71 (`אָנוּשׁ`); JFB on Jer. 17:9; Keil, *The Prophecies of Jeremiah* (1873) | Лексика и параллели Иер. 15:18, 30:12, Мих. 1:9 подтверждены. |
| Текст LXX Иер. 17:9 (`Βαθεῖα ἡ καρδία παρὰ πάντα, καὶ ἄνθρωπός ἐστιν, καὶ τίς γνώσεται αὐτόν;`) и омография `אנש` | **CONFIRMED** | Rahlfs–Hanhart *Septuaginta* (2006), Jer. 17:9; NETS | Греческий текст дословен; объяснение чтения переводчиком консонантного `אנש` как *ʾĕnôš* вместо *ʾānûš* соответствует текстологии (Walser, NETS). |
| Кальвин: *Commentary on Jeremiah* 17:9–10; *Institutes* I.11.8 (`perpetuam, ut ita loquar, esse idolorum fabricam`) и 4.15.11 | **CONFIRMED** | CTS 1851; *Institutes* I.11.8, IV.15.11 (CCEL) | Латинская формула и смысл IV.15.11 («остатки греха... не будут править и царствовать; умерщвление продолжается ежедневно») подтверждены. |
| Чарльз Ходж: *Systematic Theology* Vol. III, Sanctification §1–3 (чистое сердце vs чистая одежда; Рим. 7; «освящение состоит в двух вещах...»; смесь добра и зла; «сила верующего... не его собственная») | **CONFIRMED** | C. Hodge, *Systematic Theology*, Vol. III (CCEL `theology3.iii.iv.i–ii`) | Все 4 цитаты сн. 27, 28, 31–32 и 35 (в т.ч. *«a clean heart from clean clothes»* и *«two things...»*) подтверждены дословно. |
| Давид Кларксон: «Soul Idolatry Excludes Men Out of Heaven» (3 уровня, «питомник», `regnant, habitual idolatry`) | **CONFIRMED** (кроме битой ссылки `/web/2/`) | D. Clarkson, *Practical Works*, Vol. 2 (Edinburgh: James Nichol, 1865), pp. 299–333 (`monergism.com/soul-idolatry-excludes-men-out-heaven`) | Точно: *«still a seminary (seed bed) of sin»*, *«not reigning habitual idolatry (not that which is virtual, not that which consists in some inordinate acts and motions resisted, bewailed, pardoned)»*. |
| Томас Бостон: «Испорченное сердце было источником всего» и 4 состояния / Еккл. 7:29 | **CONFIRMED** | T. Boston, *Human Nature in its Fourfold State* (1720 / Banner of Truth, 2020), State II, Gen. 6:5 | Точно: *«a corrupt heart was the source of all»*. |
| Альберт Барнс (`shrewd guile`), JFB (`Jacob` wordplay) | **CONFIRMED** | A. Barnes, *Notes on the Bible* (Jer. 17:9); Jamieson–Fausset–Brown (Jer. 17:9) | Барнс дословно: *«full of shrewd guile, and ever seeking to overreach others»*. |
| Чарльз Сперджен: *Sermon 1241: Honest Dealing with God* (20 June 1875) | **CONFIRMED** | C. H. Spurgeon, *MTP* Vol. 21 (1875), Sermon 1241 | Точно: *«an almost Satanic shrewdness in self-deception, it readily enough makes the worse appear the better reason, and it states a lie so that it wears the fashion of truth»*. |
| Джон Флавел: *Keeping the Heart* (1668) ch. 1 | **CONFIRMED** | J. Flavel, *A Saint Indeed / Keeping the Heart* (CCEL `saintindeed.v`) | Точно: *«The heart of man is his worst part before it be regenerate, and the best afterwards: it is the seat of principles, and fountain of actions»*. |
| Джон Пайпер: интервью *Ask Pastor John* 2014 (28 Feb 2014) и 2020 (27 Apr 2020), *How Do I Reclaim My Heart?* (2014) | **CONFIRMED** | `desiringgod.org/interviews/is-the-believers-heart-desperately-sick` (28.02.2014); `is-the-christians-heart-deceitfully-wicked` (27.04.2020) | Все цитаты сн. 8, 9, 10, 22, 23 дословно соответствуют транскриптам Desiring God. |
| Джон Оуэн: сн. 14, 17, 20 (`Mortification` ch. 2, 3, 14) и сн. 37 (`Indwelling Sin` ch. 2) | **CONFIRMED** (в отличие от сн. 13 и сн. 26 — см. KIS-01/02) | J. Owen, *Works* Vol. 6 (Banner of Truth, 1965; CCEL `mort`, `indwellingsin.i.vi`) | Точны цитаты о «жилище драконов» (`Mortification` ch. 14), новом принципе (`Mortification` ch. 2), «тихих водах» (`Mortification` ch. 2) и «domination as to some things in them» (`Indwelling Sin` ch. 2). |
| Томас Мэнтон: *Complete Works* Vol. IV (James 1:22, pp. 155–158) | **CONFIRMED** | T. Manton, *Works*, Vol. IV, James 1:22, pp. 155–156 | Точно: *«A dead sea is worse than a raging sea. It is not a calm this, but a death»* и *«shifts and wiles whereby to avoid the stroke of conscience»*. |
| Луи Беркхоф (`Systematic Theology` §H.2.c.(2)), Джон Мюррей (`Redemption Accomplished and Applied`, pp. 141–154; `Principles of Conduct`), Уэйн Грудем (ch. 38), Р. К. Спраул (`Everyone's a Theologian`, 2014), Джей Стрит (`TMSJ` 30/2, Fall 2019, pp. 277–302) | **CONFIRMED** | CCEL `berkhof`; Eerdmans 1955 / 1957; Reformation Trust 2014; `tms.edu` Archive (`TMSJ` 30/2) | Положения и точные реквизиты статей/книг (включая точное заглавие и страницы Street 2019 в *TMSJ*) подтверждены. |
| Тимоти Роджерс: *A Discourse Concerning Trouble of Mind and the Disease of Melancholy* (London, 1691) | **CONFIRMED** | T. Rogers (London, 1691; Monergism PDF) | Обе цитаты (сн. 39: *fever, pleurisy, gout, stone*; сн. 40: *«Do not attribute the effects of mere Disease, to the Devil»* и *«Physick, and Diet»*) подтверждены дословно. |
| Гейдельбергский катехизис (В. 8, В. 90) и Вестминстерское исповедание (13.2; 17.3) | **CONFIRMED** | *Heidelberg Catechism* (1563), Q. 8, 90; *WCF* (1646), 13.2, 17.3 | Точно переданы смысл и номера вопросов/глав. |

### 5.4. Конкретные предложения по улучшению

1. **Исправить две атрибуции и перевод Оуэна (`KIS-01`, `KIS-02`):**
   - В `L176` (сн. 13) указать верный трактат в прозе (*Of the Mortification of Sin in Believers*, гл. 2) и перевести *«indwelling power of sin»* точно — как **«живущая внутри сила греха»** (либо при желании говорить об «осквернении» привести точную цитату Оуэна из той же гл. 2: *«all my holy things being defiled by this sin»* — «все мои святые дела оскверняются этим грехом»).
   - В `L292` (сн. 26) исправить атрибуцию с *Of Indwelling Sin* (*Works* Vol. 6) на ***The Grace and Duty of Being Spiritually Minded* («Благодать и долг духовного мышления»), ч. I, гл. 6 (*Works*, Vol. 7, pp. 333–334)**.
2. **Исправить `Pp. 477–480` у Бавинка (`KIS-03`):** в `L311` и `L359` заменить `Pp. 477–480` на **`pp. 247–253 (##477–480)`** (Baker Academic, 2008, Vol. 4) — и привязать `L217` сноской.
3. **Устранить структурные сбои (`KIS-04`, `KIS-05`, `KIS-06`):** заменить второй `<strong>Третья ошибка</strong>` (`L218`) на `<strong>Четвёртая ошибка</strong>`; заполнить пустой список `<ul class="reading-list__items">` под `Римлянам 7–8` (`L366–368`) работами D. Moo (*NICNT*), Th. Schreiner (*BECNT*), N. T. Wright, D. M. Lloyd-Jones (*Romans 7:1–8:4*) и J. Street (*TMSJ* 30/2, 2019); перенумеровать все 40 `.fn-marker` последовательно `1..40` и заменить усечённый `/web/2/` URL Кларксона (`L74`) на рабочую ссылку (`https://www.monergism.com/soul-idolatry-excludes-men-out-heaven`).
4. **Вычистить библиографический хвост и метаданные (`KIS-07`, `KIS-08`):** удалить нецитируемый `Spurgeon Sermon 1911` из `p.sources` (`L317`) и дубль Оуэна (`L304`/`L326`); поправить год комментария Кейля на Иеремию (`1872` нем. / `1873–1874` англ. вместо `1866`); исправить `Март 2025` на `Апрель 2026` у карточки `kod-da-vinchi` (`L495`) и согласовать `Обн.` (`4 июня` vs `9 июля 2026`) и `wordCount`.

### 5.5. Образцы исправленных фрагментов

**А. `KrajneBody.astro:176` (исправление сн. 13 и снятие ложной опоры на «оскверняющую»):**
> «Оуэн формулирует это со всей прямотой уже в трактате *Of the Mortification of Sin in Believers* («Об умерщвлении греха в верующих»): *«Наиболее зрелые верующие, несомненно освобождённые от осуждающей силы греха, тем не менее должны считать делом всей своей жизни умерщвлять живущую внутри силу греха»*. А чуть ниже добавляет, что в каждом нашем действии этот остаточный грех склоняет к злу или вредит доброму — *«все мои святые дела оскверняются этим грехом»*. За этой связкой стоит более тонкая аналитика, которую Оуэн развёртывает уже в *Of Indwelling Sin in Believers*...»

**Б. `KrajneBody.astro:292` (сн. 26 — верный трактат и том Оуэна):**
> `Owen J. The Grace and Duty of Being Spiritually Minded («Благодать и долг духовного мышления»), Pt. I, Ch. 6. Works, Vol. 7. Banner of Truth, 1965. Pp. 333–334.`

**В. `KrajneBody.astro:366–368` (заполнение пустой секции `#literatura`):**
```html
<div class="reading-list__group">
<h3 class="reading-list__group-title">Римлянам 7–8</h3>
<ul class="reading-list__items">
<li><span class="rl-author">Lloyd-Jones D. M.</span> <em>Romans: An Exposition of Chapter 7:1–8:4 — The Law: Its Functions and Limits</em>. Banner of Truth / Zondervan. — Подробный пастырско-экзегетический разбор «третьей позиции» по Рим. 7.</li>
<li><span class="rl-author">Moo D. J.</span> <em>The Letter to the Romans</em>. 2nd ed. NICNT. Eerdmans, 2018. — Авторитетный современный комментарий, аргументирующий прочтение Рим. 7:14–25 как опыта человека «под законом».</li>
<li><span class="rl-author">Schreiner T. R.</span> <em>Romans</em>. 2nd ed. BECNT. Baker Academic, 2018. — Детальная экзегеза контраста плоти и Духа в Рим. 7–8.</li>
<li><span class="rl-author">Street J.</span> <a href="https://tms.edu/educational-resources/journal/archive/" target="_blank" rel="noopener"><em>Romans 7: An Old Covenant Struggle Seen through New Covenant Eyes</em></a>. <em>The Master’s Seminary Journal</em> 30/2 (Fall 2019). Pp. 277–302.</li>
</ul>
</div>
```

### 5.6. Открытые вопросы

1. Выберет ли владелец сайта исправление перевода сн. 13 на точное *«живущая внутри сила греха»* (*indwelling power*) или дополнит абзац второй цитатой Оуэна из той же гл. 2 (*«all my holy things being defiled by this sin»*) для сохранения темы осквернения?
2. Следует ли синхронизировать формулировки о Рим. 7 в `KrajneBody.astro:170` и `Rimlyanam7Body.astro` при следующем перекрёстном аудите `Rimlyanam7Body.astro`?

---

## 6. Исследование №4 · Джон Гилл (1697–1771). Часть III: Экзегет (`/articles/dzhon-gill-chast-4-ekzeget/`)

**Проверяемый слой:** `src/pages/articles/dzhon-gill-chast-4-ekzeget/index.astro`, `src/components/article-pilots/gill-part4/GillPart4ArticleBody.astro` (239 строк), `GillPart4HeaderHero.astro`, `GillPart4PageHead.astro` (311 строк), `src/content/articles/dzhon-gill-chast-4-ekzeget.mdx` (метаданные/schema), а также перекрёстная согласованность с `src/components/article-pilots/gill-series/gillSeriesData.ts` и `gillLearningData.ts` на якоре `5427d47bc345c7d4cdccd7a6f28f16ceceed89ef`.

**Что уже учтено и не дублируется:** легаси-перестановка номера части (`dzhon-gill-chast-4-ekzeget` = «Часть III. Экзегет», а `dzhon-gill-chast-3-nasledie` = «Часть IV. Наследие») зафиксирована как осознанное исключение `GILL-SLUG-NUMBERING-LEGACY` / `AQ-10` (`WORK_QUEUE.md`); завышенное время чтения (`readingTime: 71` мин при 3 631 слове основной прозы / 4 153 словах всего файла `GillPart4ArticleBody.astro`) и общие рендер/CSS/a11y-контракты серии не дублируются в отдельные дефекты.

### 6.1. Краткая оценка качества

Статья выделяется удачным замыслом: она **исправляет распространённые историографические упрощения о Джоне Гилле** — честно отделяет *Проповедь 95* («Ответ автору Бирмингемского диалога») от *The Cause of God and Truth* в атрибуции знаменитого образа проповедника-глашатая, точно воспроизводит супралапсарианское различие «отвержения» (*rejection* / *preterition*) и «осуждения» (*reprobation*), вводит различение исторической и спасающей веры («долг веры» в *Body of Doctrinal Divinity*, Book VI, ch. 4), корректно ограничивает анахроничное чтение *Сукка 55b* и даёт трезвую оценку Сперджена из *Commenting and Commentaries* (1876). Все проверенные цитаты из *Body of Doctrinal Divinity* (Book II, ch. 3; Book VI, ch. 4), *Exposition of the Song of Solomon* (1728), *Sermon 95*, *Cause of God and Truth* (1 Тим. 2:4; 2 Пет. 3:9; 2 Кор. 5:19; Part III *Of Reprobation*) и 18 стихов Синодального перевода подтверждены.

Однако при полной сверке с первоисточниками выявлены **серьёзная подмена источника и искажение позиции Гилла по Рим. 12:6 (`analogia fidei`)**, **неточная привязка «семи универсальных текстов» к Part I *Cause of God and Truth* (Рим. 8:29 и Рим. 9:11 относятся к Part II ch. 2, а не к возражениям Part I)**, **сырые неразрешённые скобочные индексы `[21; 12]` в публичной прозе**, **неиспользуемая запись *Shabbat 116b***, **следы несогласованной редакторской правки («кафолическая по духу», `passage` ×3, устаревшие метки квиза)** и **UI/метаданные сбои (`gill-card__kicker--current` на двух карточках сразу, дублирование двух списков первоисточников, устаревший `SITE_CONFIG.page`)**.

### 6.2. Существенные проблемы (exact spans)

| № | Локация (`5427d47b`) | Класс проблемы | Суть и доказательство |
|---|---|---|---|
| **GILL4-01** | `GillPart4ArticleBody.astro:52–53, 165–166`; `GillPart4PageHead.astro:216–227` (`q1`) | Подмена первоисточника и искажение позиции по *analogia fidei* | Текст утверждает, что *«Толкуя слова Павла… (Рим 12:6, analogia fidei), Гилл понимает „меру“ или „правило веры“ не как общий принцип „Писание толкует Писание“, а как согласие с исповеданной верой Церкви. Он приводит Пискатора… и Парея, для которого „правило веры“ — это Апостольский и Никейский символы. Через них Гилл возводит понятие к Тертуллиану…»* (`L52`), повторяя то же в `L53` («В толковании Рим. 12:6 Гилл… цитирует Пискатора, Парея и Тертуллиана») и `q1` (`PageHead.astro:216–226`). **Сверка с первоисточниками:** (а) В *Exposition of the New Testament* на **Рим. 12:6** Пискатор, Парей и Тертуллиан **не упоминаются вообще** — там Гилл прямо даёт внутрибиблейское правило *Scriptura sui ipsius interpres*: *«or the Scriptures themselves, the sure word of prophecy, the rule and standard of faith and practice: the scope of the text is to be attended to, its connection with the preceding or following verses, or both; and it is to be compared with other passages of Scripture, and accordingly to be explained»*. (б) Цитаты из Кальвина, Пискатора, Парея (*Paraeus*) и Тертуллиана (*On the Veiling of Virgins*) взяты из **Введения к *A Body of Doctrinal Divinity* (1769, Introduction, §4e4e)**, где Гилл защищает законность вероучительных статей/символов веры в системе догматики, а не отвергает «Писание толкует Писание» как метод экзегезы. (в) В приводимой Гиллом цитате Парея назван только **Апостольский символ веры** (*Symbol of the Apostolic faith / Apostles' Creed*), а не Никейский («Никейский символ» в `L52, L165` и `PageHead.astro:219, 226` привнесён из современной вторичной дискуссии без оговорки). |
| **GILL4-02** | `GillPart4ArticleBody.astro:55, 86, 91, 95, 108–109, 174`; `GillPart4HeaderHero.astro:16` | Неточная атрибуция текстов и секций *The Cause of God and Truth* | В `L55, L108–109, L174` перечислены «семь универсальных текстов» в *The Cause of God and Truth* против Уитби (`1 Тим 2:4, 2 Пет 3:9, Ин 3:16, 1 Ин 2:2, Ин 1:29, Рим 8:29, Рим 9:11`). При сверке со структурой *Cause*: (а) **Рим. 8:29 и Рим. 9:11 не относятся к Part I** (возражениям арминиан со словами «все»/«мир») — в *Cause* они разбираются в **Part II, Chapter 2 (*Of Election*)** как положительные аргументы избрания; называть их «универсальными» текстами неверно (в самой статье `L109` вынужденно переходит от смысла слова «мир» к разбору «предузнал» и «изволения Божия в избрании»). (б) **Ин. 3:16** и **Ин. 1:29** не образуют самостоятельных секций в Part I *Cause* (в Part I по Ин. выделены лишь секции XXIX–XXXI на Ин. 5:34, 5:40, 7:32); приводимые в `L109` формулировки по Ин. 1:29 (*«original sin»*, жертвы *«только за сынов Израиля»*) воспроизводят ***Exposition* на Ин. 1:29**, а цитаты по Ин. 3:16 в `L91` (*«every son and daughter of Adam… special love»*) и `L95` (*«the phrase whosoever believeth… division… distinction»*) не находятся дословно в *Exposition* на Ин. 3:16 и *Body* VI.4 и требуют явной сверки с бумажным/полным текстом *Cause* Part I Section LVII (1 Ин. 2:2) либо уточнения источника. (в) В `L121, L174` ссылку на *Cause, Part III, Of Reprobation* желательно уточнить до **`Part III, Ch. 1`** (так как глава *Of Reprobation* есть также в Part II, Ch. 1). |
| **GILL4-03** | `GillPart4ArticleBody.astro:125, 127` | Сырые внутренние индексы в публичном тексте | В прозе `L125` (`из посмертного сборника Sermons and Tracts [21; 12]:`) и в `<span class="mq-translation-reference">[21; 12].</span>` (`L127`) остались неразрешённые числовые коды **`[21; 12]`** (при полном отсутствии `.fn-marker` в статье). Полное название сборника — *A Collection of Sermons and Tracts* (2 vols., London: G. Keith, 1773; ответ на *Birmingham Dialogue-Writer* входит в Vol. II, pp. 119–147; уточнить конкретные страницы выбранного издания вместо `[21; 12]`). |
| **GILL4-04** | `GillPart4ArticleBody.astro:192` | Библиографический фантом в источниках | В `#sec-sources` приведён `Babylonian Talmud. Tractate Shabbat, 116b — раввинистическая дискуссия о неприкосновенности буквы Торы, параллель к Мф 5:17–18`, хотя ни трактат *Shabbat 116b*, ни Мф. 5:17–18 **ни разу не упоминаются** в `Part 4` (запись перекочевала из контекста о раввинистике *Части II*). |
| **GILL4-05** | `GillPart4ArticleBody.astro:53, 112, 114, 145, 161`; `GillPart4PageHead.astro:226, 276, 299` | Утечка метакомментариев, дрейф квиза и англицизмы | (а) В `L53` сохранился ответ на прошлую редакционную реплику: *«а выражение „кафолическая по духу“ остаётся редакционной характеристикой»* — хотя сама фраза `«кафолическая по духу»` уже удалена из `L52` и осталась лишь в скрытом пояснении `q1` (`PageHead.astro:226`: *«подчёркнуто „кафолической“»*). Аналогичные метаоценки прорываются в `L114` (*«и должно оцениваться как его конфессиональная экзегеза»*) и `L161` (*«Поэтому passage уточняет обвинение, но не закрывает спор…»*) — связано с корнем `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`. (б) В `PageHead.astro` устарели `sourceRef.label` квиза после переименования заголовков: `q3` (`L276`) указывает `'Кульминация: спор с раввином Йохананом'` вместо `'Поздняя раввинистическая параллель: Йоханан'` (`L111`); `q4` (`L299`) — `'Долг веры: тонкое различие против ярлыка «гипер»'` вместо `'Долг веры: различие и продолжающийся спор'` (`L152`). (в) Англицизмы в русской прозе: непереведённое `passage` ×3 (`L53, L112, L161`), `supralapsarian-акцент` (`L145`) и `universal offer` (`L161` при русском «всеобщее предложение» в `L153`). |
| **GILL4-06** | `GillPart4ArticleBody.astro:7–22, 168–195, 213–227` | Дублирование активного класса на полке и двойная библиография | (а) В `GillSeriesShelf` класс `gill-card__kicker--current` стоит **и на `Часть I` (`L8`), и на текущей `Часть III` (`L22`)** — в серии одновременно подсвечены две карточки. (б) В конце статьи подряд идут **две отдельные библиографические секции**: `#sec-sources` (`L168–195`, перед квизом) и `#sec-primary-source-apparatus` (`L213–227`, после `.gbs2-next` и `GillEditorialAtlas`), повторно перечисляющие *The Cause of God and Truth*, *A Body of Doctrinal Divinity* и *Song of Solomon*. У `Louis Berkhof. Systematic Theology` (`L184`) не указан год издания (`1938` / `1949`, rev. enl. ed.). |
| **GILL4-07** | `GillPart4PageHead.astro:167–168`; `GillPart4ArticleBody.astro:77, 100, 109` | Устаревший `SITE_CONFIG.page` и лишние скобки в Синодальном тексте | (а) `SITE_CONFIG.page` (`PageHead.astro:167–168`) сохранил заглушку всей серии / первой части: `id: 'dzhon-gill-1697-1771'`, `title: 'Джон Гилл (1697–1771): доктор Многотомный'` вместо данных Части III; `wordCount: 4060` (в файле `3 631` слово прозы / `4 153` всего; см. также `readingTime: 71` по `AQ-10`). (б) В цитатах Писания `L77`, `L100` и `L109` в квадратные скобки заключены слова, **реально присутствующие в Синодальном переводе** (`[исполнением]` в 2 Пет. 3:9, `[грехи]` в 1 Ин. 2:2, `[на Себя]` в Ин. 1:29 — перенос английского курсива KJV). |

### 6.3. Подтверждения и первоисточники

| Тезис / цитата статьи | Статус | Источник, точное издание | Сверка |
|---|---|---|---|
| *The Cause of God and Truth* (1735–1738) как ответ Daniel Whitby (*Discourse concerning… Election and Reprobation*, London, 1710; 2nd ed. 1735) | **CONFIRMED** | John Gill, *The Cause of God and Truth*, 4 parts (1735–1738), Preface; D. Whitby (1710) | Полемический повод (*«accounted an unanswerable one… Why do not ye answer Dr. Whitby?»*), 4-частная структура и датировки 1735–1738 подтверждены дословно. |
| *An Exposition of the Song of Solomon* (1728): цитата `«The whole is figurative and allegorical…»` и критика Боссюэ/Кокцея (`too fanciful, and without foundation`) | **CONFIRMED** | J. Gill, *An Exposition of the Book of Solomon’s Song* (London, 1728), Introduction | Обе английские цитаты (`L47`, `L49`) и упоминание 7-дневной схемы Боссюэ + 7 церквей Асии Кокцея подтверждены дословно. |
| Оценка Ч. Сперджена о Гилловских притчах («находит смысл в каждой детали и мелкой подробности») | **CONFIRMED** | C. H. Spurgeon, *Commenting and Commentaries* (London: Passmore & Alabaster, 1876), p. 9 (Entry #8) | Точно: *«except now and then when he tries to open up a parable, and finds a meaning in every circumstance and minute detail»*. |
| *Cause* Part I, Section XLV (1 Тим. 2:4): три цитаты (`a real, certain, and actual salvation`, `some of all sorts, as Austin did long ago…`, `I rather think that by all men are meant the Gentiles`) | **CONFIRMED** | J. Gill, *Cause of God and Truth*, Part I, Section XLV (`1 Tim. 2:4`) | Все три цитаты (`L64, L68, L72`) и логика 7 пунктов (с отсылкой к контексту молитвы за царей в 1 Тим. 2:1–2 и блаж. Августину) подтверждены дословно. |
| *Cause* Part I, Section LVI (2 Пет. 3:9): о «сосудах гнева» (Рим. 9:22), «заблуждении» (2 Фес. 2:11) и ключе `εἰς ἡμᾶς` (`to us-ward`) | **CONFIRMED** | J. Gill, *Cause of God and Truth*, Part I, Section LVI (`2 Pet. 3:9`, pp. 62–63) | Ключевая аргументация по `to us-ward` / «возлюбленным» подтверждена (в *Body* VI.4 формула повторена кратко, в *Cause* Sec. LVI — развёрнуто с Рим. 9:22 и 2 Фес. 2:11). |
| Связь *1 John 2:2* с адвокацией *1 John 2:1* и *John 17:9* (`for whom Christ is a propitiation, he is also an advocate…`) | **CONFIRMED** | J. Gill, *Exposition* on 1 John 2:2; *Body of Doctrinal Divinity*, Book VI, ch. 4 | Аргумент подтверждён дословно (в *Exposition* 1 John 2:2 и *Body* VI.4: *«for whom Christ is a propitiation he is also an advocate… yea, there is a world he will not pray for, John 17:9»*). |
| Талмуд *Сукка 55b* (плач р. Йоханана о жертвеннике и народах мира) и ответ Гилла (в *PageHead* `q3`) | **CONFIRMED** | Babylonian Talmud, *Sukkah* 55b; J. Gill, *Exposition* on John 3:16 (`T. Bab. Succa, fol. 55. 2`) | Текст Талмуда (`«Woe to the nations of the world… while the Temple stood, the altar atoned for them…»`) подтверждён; использование Гиллом *Sukkah 55b* против раббинического партикуляризма подтверждено. |
| *Cause* Part I, Section XL (2 Кор. 5:19–20): «не предложение примирения миру, а провозглашение» и Part III ch. 1 (*Of Reprobation*): `will of command` vs `will, determining what shall be done` | **CONFIRMED** | J. Gill, *Cause*, Part I, Section XL (`2 Cor. 5:19`); *Cause*, Part III, Ch. 1 (`Of Reprobation`) | Обе цитаты (`L118` и `L123`) подтверждены дословно (*«not an offer of reconciliation to the world, but a proclamation or declaration of peace…»*; *«they only express God's will of command…»*). |
| *Sermon 95* («Ответ автору Бирмингемского диалога»): образ *kerukas / kerussein* (глашатая мира) | **CONFIRMED** | J. Gill, *A Collection of Sermons and Tracts* (1773), Vol. II, *An Answer to the Birmingham Dialogue-Writer* (Sermon 95) | Цитата (`L127`: *«The ministers are kerukas, criers or heralds; their business is kerussein…»*) подтверждена дословно, и поправка об атрибуции не *Cause*, а *Sermon 95* исторически верна. |
| *A Body of Doctrinal Divinity* Book II, ch. 3 (*Of the Decree of Rejection*): *rejection* vs *reprobation* (Иер. 6:30), *pure mass of creatureship or creability*, ангелы vs *apostate sons of Adam* | **CONFIRMED** | J. Gill, *A Body of Doctrinal Divinity* (1769), Book II, Ch. 3 | Все три цитаты (`L134, L143, L148`) и двушаговая структура (*preterition* + *appointment to wrath*) подтверждены дословно. |
| *A Body of Doctrinal Divinity* Book VI, ch. 4: долг веры (`men may be bound to believe…`, `The Indians who have never heard of Christ…`) | **CONFIRMED** | J. Gill, *A Body of Doctrinal Divinity* (1769), Book VI, Ch. 4 | Обе цитаты (`L155, L159`) по Ин. 1:7 и о язычниках подтверждены дословно. |
| 18 цитат Синодального перевода (`public-domain-russyn.json`) | **CONFIRMED** (с лишними скобками в 3 стихах — см. `GILL4-07`) | `/tmp/gb-audit/data/bible/public-domain-russyn.json` | Смысл и лексика Кол. 2:17, Рим. 12:6, 1 Тим. 2:1–4, 2 Пет. 3:9, Рим. 9:22, 2 Фес. 2:11, Ин. 3:16, 1 Ин. 2:2, Ин. 17:9, Ин. 1:29, Рим. 8:29, Рим. 9:11, 2 Кор. 5:19–20, Иер. 6:30, Ин. 1:7 соответствуют Синодальному тексту. |
| Перекрёстные ссылки на другие маршруты сайта в `L165` | **CONFIRMED** | `/tmp/gb-audit/src/pages/articles/{hermenevticheskaya...,rimlyanam-7...,krajne-li...,kod-da-vinchi}` | Все 4 маршрута реально существуют в опубликованном дереве. |

### 6.4. Конкретные предложения по улучшению

1. **Исправить трактовку *analogia fidei* / Рим. 12:6 (`GILL4-01`):** в `L52–53, L165–166` и `PageHead.astro:216–227` отделить *Exposition of the New Testament* на Рим. 12:6 (где Гилл как раз опирается на сопоставление Писания с Писанием, контекст и *scope* текста) от Введения к *A Body of Doctrinal Divinity* (§4e4e, где он цитирует Пискатора, Парея и Тертуллиана, защищая систематические исповедания и **Апостольский символ веры** — без приписывания Парею Никейского символа).
2. **Уточнить корпус «семи текстов» (`GILL4-02`):** убрать Рим. 8:29 и Рим. 9:11 из числа «универсальных текстов» Part I *Cause* (обозначив их точно как положительные тексты избрания в *Cause*, Part II, Ch. 2, либо заменив их в списке 7 «универсальных» текстов на реальные секции Part I — напр., Ин. 5:40, 2 Кор. 5:14–15, 2 Кор. 5:19, Евр. 2:9, 2 Пет. 2:1); для Ин. 1:29 и Ин. 3:16 указать точное место (сопоставление внутри *Cause* Part I Sec. LVII / *Exposition* / *Body* VI.4), а для *Of Reprobation* (`L121, L174`) — `Part III, Ch. 1`.
3. **Убрать технические хвосты и библиографический мусор (`GILL4-03..GILL4-07`):**
   - Заменить `[21; 12]` (`L125, L127`) на библиографическую ссылку (`Vol. II, An Answer to the Birmingham Dialogue-Writer`, либо подключить `.fn-marker`).
   - Удалить нецитируемый `Babylonian Talmud. Tractate Shabbat, 116b` (`L192`) и добавить год издания для Louis Berkhof (`L184`).
   - Вычистить из `L53, L112, L114, L145, L161` остатки внутренней полемики («выражение „кафолическая по духу“ остаётся редакционной характеристикой»), слова `passage` ×3, `supralapsarian-акцент` и `universal offer`; синхронизировать `sourceRef.label` в `q3`/`q4` (`PageHead.astro:276, 299`) с текущими заголовками `L111` и `L152`.
   - Снять лишний класс `gill-card__kicker--current` с карточки `Часть I` (`L8`), объединить дублирующиеся `#sec-sources` и `#sec-primary-source-apparatus`, обновить `SITE_CONFIG.page` (`id`, `title`, `wordCount`) и убрать лишние скобки `[исполнением]`, `[грехи]`, `[на Себя]` в `L77, L100, L109`.

### 6.5. Образцы исправленных фрагментов

**А. `GillPart4ArticleBody.astro:52–53` (точное различение *Exposition* на Рим. 12:6 и *Body* Intro):**
> «**Regula fidei — догматический контроль.** Пятая координата самая характерная и самая спорная в методе Гилла. В самом комментарии на Рим. 12:6 («по мере веры», *analogia fidei*) он воспроизводит классическое реформатское правило: необходимо учитывать цель текста, связь с соседними стихами и объяснять Писание через сравнение с другими местами Писания. Но во Введении к *A Body of Doctrinal Divinity* (§4e4e) Гилл идёт дальше и защищает соответствие толкования сформулированному вероучению церкви: он цитирует Пискатора (*«analogous to the articles of faith… agreeing with them… not repugnant»*), Парея — возводящего *regula fidei* к Писанию и Апостольскому символу веры — и Тертуллиана (*«The rule of faith is truly one, solely immoveable…»*). Экзегеза у Гилла сознательно работает внутри принятой христианской ортодоксии, не подменяя собой Писание, но сверяясь с его догматическим строем.»

**Б. `GillPart4ArticleBody.astro:125, 127` (снятие `[21; 12]`):**
> `...а из <strong>Проповеди 95</strong> («Ответ автору Бирмингемского диалога») в посмертном собрании <em>A Collection of Sermons and Tracts</em> (1773, Vol. II):` (и удалить `<span class="mq-translation-reference">[21; 12].</span>` из `L127`).

### 6.6. Открытые вопросы

1. Какой вариант чистки «семи текстов» предпочтёт редактор: оставить 5 реальных «универсальных» секций + Ин. 3:16 / Ин. 1:29 с уточнённой атрибуцией (убрав Рим. 8:29 и Рим. 9:11 в отдельный абзац о *Part II, Ch. 2*) или заменить Рим. 8:29 и 9:11 на реальные «универсальные» тексты Part I *Cause* (например, 2 Кор. 5:14–15, 2 Кор. 5:19, Евр. 2:9)?
2. Следует ли объединить `#sec-sources` и `#sec-primary-source-apparatus` в единую структуру для всей серии «Джон Гилл» (проверив аналогичный шаблон в `gill-part1..3`)?


