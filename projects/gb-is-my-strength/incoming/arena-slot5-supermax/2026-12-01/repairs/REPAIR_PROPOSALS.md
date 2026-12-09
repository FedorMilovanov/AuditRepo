# ПАКЕТ ИНЖЕНЕРНЫХ ПРЕДЛОЖЕНИЙ ПО ЛОКАЛЬНЫМ НАХОДКАМ (СЛОТ 5)

**Автор:** `ARENA-SUPER-MAX-EXPERT-SLOT5` (Агент «Веритас-5»)  
**Дата:** 2026-12-01  
**Целевой коммит Продукта:** `b3b054c3126a1f15f3a4107764127584c44932c0`  
**Статус:** Готовые патчи и спецификации для передачи профильным владельцам

> **ВАЖНО:** Данные идентификаторы являются **локальными номерами находок (intake IDs)** Слота 5 и не образуют альтернативной матрицы дефектов.

---

## 1. DEF-02: Адаптивная обёртка таблицы в «Мысленной жизни сердца»
* **Файл:** `src/components/article-pilots/myslennaya/MyslennayaBody.astro`
* **Каноническая матрица:** Проявление активной строки `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION` (Issue #577).
* **Контекст проблемы:** Таблица различия здоровой медитации и болезненного самокопания (4 строки, 3 колонки) выведена тегом `<table class="manuscript-table">` на строке 71 без адаптивного контейнера `.table-scroll`.
* **Разграничение с `SYS-READING-TABLE-KEYBOARD-SCROLL`:** Таблица не является широким числовым набором данных; она требует адаптивного стекового представления на мобильных экранах (320–390px).
* **Единственный следующий владелец:** Владелец строки `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION`.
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
* **Каноническая матрица:** Local intake issue (гигиена метаданных / кандидат в тему `ST-EDITORIAL`).
* **Контекст проблемы:** Поле `title` содержит суффикс ` | Господь Бог — Сила Моя`, загрязняющий Schema.org `Article.headline`, `BreadcrumbList`, OpenGraph `og:title` и `seriesPrev.data.title`.
* **Единственный следующий владелец:** `WORK_QUEUE / Product PR`.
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

## 3. DEF-01: Унификация вывода ссылок на источники карточек в «Диотрефах»
* **Файл:** `src/components/article-pilots/diotrophes/DiotrophesDraft.astro`
* **Каноническая матрица:** Local intake issue (редакционная доработка разметки карточек; не путать со строкой утечки каталога `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`).
* **Контекст проблемы:** В блоке `authority-capture` условие `card.id === 'darrin-patrick'` блокировало вызов `readerLinksForCard(card)` для карточек Дрисколла и Готарда.
* **Единственный следующий владелец:** `WORK_QUEUE editorial pass`.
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

## 4. DEF-04: Статус размещения FaithfulWitnessSupplement вне `<main>`
* **Файл:** `src/components/article-pilots/diotrophes/DiotrophesWave11Draft.astro`
* **Канонический статус:** `ACCEPTED ARCHITECTURAL COMPROMISE` (не дефект кода).
* **Анализ:** Код намеренно держит `<FaithfulWitnessSupplement />` снаружи `<main>`, чтобы избежать дефекта Chromium PDF Print (потеря 24 страниц при печати, проверено в `scripts/diotrophes-wave12-browser-contract.mjs`). Доступность соблюдена через `aria-labelledby`.
* **Единственный следующий владелец:** Владелец тестового сюита печати (мутация не требуется).

---

## 5. DEF-05: Ссылки на медиафайлы Wikimedia Commons в «Коде да Винчи»
* **Файл:** `src/components/article-pilots/kod-da-vinchi/EvidenceSection.astro`
* **Канонический статус:** `OPTIONAL ENHANCEMENT / HOLD` (не является блокером публикации или текущим дефектом).
* **Анализ:** Изображения отображаются корректно; требование 100% автономного кэша для всех исторических иллюстраций не является обязательным критерием текущего релиза.
* **Единственный следующий владелец:** `WORK_QUEUE optional / HOLD`.
