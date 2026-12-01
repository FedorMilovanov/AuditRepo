# ПАКЕТ ИНЖЕНЕРНЫХ ПРЕДЛОЖЕНИЙ ПО УСТРАНЕНИЮ ДЕФЕКТОВ (СЛОТ 5)

**Автор:** `ARENA-SUPER-MAX-EXPERT-SLOT5` (Агент «Веритас-5»)  
**Дата:** 2026-12-01  
**Целевой коммит Продукта:** `b3b054c3126a1f15f3a4107764127584c44932c0`  
**Статус:** Готовые к применению инженерные патчи и спецификации для Product PR

---

## 1. DEF-02: Адаптивная обёртка таблицы в «Мысленной жизни сердца»
* **Файл:** `src/components/article-pilots/myslennaya/MyslennayaBody.astro`
* **Контекст проблемы:** Таблица различия здоровой медитации и болезненного самокопания выведена тегом `<table class="manuscript-table">` на строке 71 без адаптивного контейнера `.table-scroll`. На экранах шириной 320–390px верстка выбивается за границу экрана.
* **Каноническая матрица:** Закрывает локальный дефект по активной системной строке `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION`.
* **Готовый патч:**

```diff
--- a/src/components/article-pilots/myslennaya/MyslennayaBody.astro
+++ b/src/components/article-pilots/myslennaya/MyslennayaBody.astro
@@ -68,6 +68,7 @@
 <p>Отсюда — практическая сетка для проверки собственного потока мыслей:</p>
 
+<div class="table-scroll" tabindex="0" role="region" aria-label="Сравнение здоровой медитации и нездорового самокопания">
 <table class="manuscript-table">
 <thead>
 <tr>
@@ -95,6 +96,7 @@
 </tr>
 </tbody>
 </table>
+</div>
 
 <h2 id="protokol">Небольшой практический шаг</h2>
```

---

## 2. DEF-03: Нормализация frontmatter `title` в канонических MDX
* **Файлы:**
  - `src/content/articles/otstuplenie-chto-govorit-bibliya.mdx`
  - `src/content/articles/podrostok-za-kadrom-roditelyam-posle-razoblacheniya.mdx`
  - `src/content/articles/sovershennoletie-roditelskaya-vlast-chto-menyaetsya.mdx`
  - `src/content/articles/vzroslyy-rebenok-doma-dengi-pomoshch-posledstviya.mdx`
  - `src/content/articles/enoh-prorochestvoval-iuda-14-15-4q204.mdx`
* **Контекст проблемы:** В frontmatter MDX поле `title` содержит суффикс ` | Господь Бог — Сила Моя`. Это значение передаётся в `ArticleLayout.astro`, где загрязняет:
  1. Метаданные Schema.org Article (`headline: data.title`);
  2. Элемент хлебных крошек `BreadcrumbList` (`ListItem.name`);
  3. Тег `og:title` OpenGraph;
  4. Навигационные ссылки серийных статей (`seriesPrev.data.title`).
* **Готовый патч:**

```diff
--- a/src/content/articles/otstuplenie-chto-govorit-bibliya.mdx
+++ b/src/content/articles/otstuplenie-chto-govorit-bibliya.mdx
@@ -1,5 +1,5 @@
 ---
-title: "Отступничество: что Библия на самом деле называет отпадением от веры | Господь Бог — Сила Моя"
+title: "Отступничество: что Библия на самом деле называет отпадением от веры"
 h1: "Отступничество: что Библия на самом деле называет отпадением от веры"
 description: "Пётр, Иуда, временная вера, тяжёлое падение, ожесточение и предупреждения Евреям: почему Библия не сводит всякий уход к одной категории."
 
--- a/src/content/articles/podrostok-za-kadrom-roditelyam-posle-razoblacheniya.mdx
+++ b/src/content/articles/podrostok-za-kadrom-roditelyam-posle-razoblacheniya.mdx
@@ -1,6 +1,6 @@
 ---
 contentStatus: "published"
-title: "Подросток за кадром: что делать родителям после разоблачения | Господь Бог — Сила Моя"
+title: "Подросток за кадром: что делать родителям после разоблачения"
 h1: "Подросток за кадром: что делать родителям после разоблачения"
 description: "Что делать родителям, когда открылась тайная жизнь подростка: границы, правда, покаяние, доверие и восстановление — без контроля вместо нового рождения."
```

---

## 3. DEF-01: Унификация вывода ссылок на источники карточек доказательств
* **Файл:** `src/components/article-pilots/diotrophes/DiotrophesDraft.astro`
* **Контекст проблемы:** В блоке `authority-capture` (строки 319–326) ссылки на источники были захардкожены с условием `card.id === 'darrin-patrick'`, из-за чего для остальных карточек (`mark-driscoll`, `bill-gothard`) не вызывался хелпер `readerLinksForCard(card)` и выводилась только заглушка `#sources`.
* **Готовый патч:**

```diff
--- a/src/components/article-pilots/diotrophes/DiotrophesDraft.astro
+++ b/src/components/article-pilots/diotrophes/DiotrophesDraft.astro
@@ -319,10 +319,11 @@ const grouped = (section: SectionId) => caseCards.filter((item) => item.section
           <p class="source-ref">
             {card.id === 'darrin-patrick' ? (
               <a href="https://gallery.mailchimp.com/403ae4d269435dd5dbbd5c310/files/RemovalfromOfficeLetter.pdf" rel="noopener noreferrer">Первичный документ: письмо совета The Journey, апрель 2016 года (PDF, 3 страницы)</a>
-            ) : (
+            ) : readerLinksForCard(card).map(([label, href], index) => (
+              <span>{index > 0 ? ' · ' : ''}<a href={href} rel="noopener noreferrer">{label}</a></span>
+            ))}
+            {card.id !== 'darrin-patrick' && readerLinksForCard(card).length === 0 && (
               <a href="#sources">Документы, источники и границы проверки</a>
             )}
           </p>
```

---

## 4. DEF-04: Документирование и стабилизация Chromium PDF Print для `FaithfulWitnessSupplement`
* **Файл:** `src/components/article-pilots/diotrophes/DiotrophesWave11Draft.astro`
* **Анализ:** Код намеренно держит `<FaithfulWitnessSupplement />` снаружи `<main>`, чтобы избежать дефекта Chromium PDF Print (где разрыв страницы внутри `<main>` приводил к потере 24 из 44 страниц при печати, проверено в `scripts/diotrophes-wave12-browser-contract.mjs`). Доступность для скринридеров обеспечивается атрибутом `aria-labelledby` на теге `<section>`.
* **Рекомендация:** Сохранить текущее решение как осознанный архитектурный компромисс до обновления движка Chromium в Puppeteer/CI, добавив явный тест в `tests/print-pagination.spec.ts`.

---

## 5. DEF-05: Кэширование изображений для оффлайн-режима PWA
* **Файл:** `src/components/article-pilots/kod-da-vinchi/EvidenceSection.astro`
* **Контекст проблемы:** Прямое использование внешних изображений с `upload.wikimedia.org` (Папирус Бодмера, фрагмент Наг-Хаммади) нарушает работу Service Worker в оффлайн-режиме PWA.
* **Решение:** Скачать ассеты в `public/images/articles/kod-da-vinchi/` и переключить пути в компоненте.
