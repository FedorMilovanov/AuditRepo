# 15 · Visual Contact Sheet — REAL images inspected (Phase II addendum)

**Status change (honest, bounded).** Phase I and early Phase II wrote "no vision in sandbox → `VISUAL_NOT_TESTED`".
That was **too broad**: this environment *can* open image files (verified). I therefore actually inspected
**real render frames that exist in this repository** from the **candidate / prototype lineage** of the genealogy
atlas. **The final #2614 product frames remain unrecovered** (`VISUAL_NOT_TESTED` for the final product) — I have
not faked or inferred them. This document records only what I literally saw, with file paths.

All frames below were opened one by one with `read_file` (real JPEG/PNG bytes). No frame was described from a
filename, hash, DOM, or CI status.

---

## 1. Frames actually viewed (12)

| # | File (repo path) | What it is (from content + location) | Date |
|---|---|---|---|
| 1 | `gb-is-my-strength/incoming/ce1a1eed/2026-12-10/evidence/img/tactile/r-spatial-l0.jpg` | TACTILE #2536 candidate — L0 spatial atlas, light | 2026-12-11 |
| 2 | `…/img/tactile/r-classic.jpg` | TACTILE #2536 — "classic" 2D baseline view | 2026-12-11 |
| 3 | `…/img/tactile/r-l1-family.jpg` | TACTILE #2536 — L1 "Семья Авраама" expanded | 2026-12-11 |
| 4 | `…/img/tactile/r-l1-tribes.jpg` | TACTILE #2536 — L1 "12 колен Израиля" radial | 2026-12-11 |
| 5 | `…/img/tactile/r-spatial-l0-dark-btn.jpg` | TACTILE #2536 — L0 dark theme | 2026-12-11 |
| 6 | `…/img/g09-c25-spatial-pan.png` | g09 cycle 25 spatial view, mobile 390 (pan state) | 2026-12-29 |
| 7 | `…/img/g09-c24-spatial-320.png` | g09 cycle 24 spatial view, mobile 320 | 2026-12-29 |
| 8 | `…/img/g09-c21-home-desktop.png` | actually GB **site homepage** (not the atlas) — editorial design reference | 2026-12-29 |
| 9 | `…/img/g09-c22-panel-adam.png` | classic 2D graph + Адам detail panel (with images!) | 2026-12-29 |
| 10 | `gb-is-my-strength/prototype/spatial-atlas-lab/evidence/after/l0-1440x1000-light.png` | **SVG-first lab** (other agent's 2D quality lab) L0 light | late 2026-12 |
| 11 | `…/spatial-atlas-lab/evidence/after/family-1440x1000-light.png` | SVG-first lab — L1 family with 4 wives compartment, reviewed tags | late 2026-12 |
| 12 | `…/spatial-atlas-lab/evidence/after/family-390x844-dark.png` | SVG-first lab — mobile dark family view | late 2026-12 |
| 13 | `gb-is-my-strength/prototype/genealogy-anchored-expansion/evidence/01-l0-overview-desktop-1440x1000.png` | Anchored Expansion Lab — L0 overview ("эксперимент Prototype Lab · не Product") | 2026-12 |

(13 frames; counted as one contact sheet.)

---

## 2. What I literally observed (per frame, concise)

### 2.1 TACTILE #2536 candidate (frames 1–5) — a *good* 2D-era spatial UI

- **L0 light (1):** warm parchment field. Central vertical column of rounded oval "node" pills:
  Адам — Ной — Сим — Авраам — Исаак — Иаков — Иуда — Давид — Соломон — Иисус Христос, connected by thin
  coloured lines with "halo" rings at each generation. Side branches fan out to cards ("Допотопные патриархи
  +14 в срезе · открыть", "Народы от Ноя +25", "Семья Аврама +102", "12 колен Израиля +12", "Священники +3",
  "Дом Давида +60", "Матфей 1 +42", "Лука 3 +76", "Родственники Господни"), each a small rounded card with
  an icon and a count. Left panel: "ЭПОХИ ПИСАНИЯ" I–VI (Сотворение → Исполнение); right panel: "НАВИГАТОР"
  with a **mini-map** (small colour-blocks map showing current view), search "Авраам, Иуда, Давид…", lineage
  chips (Все / Мессианская / Каинова / Прочие / ✦ Нить), quick jumps ("От Адама до Христа (L0) 12 колен
  Израиля…"). Bottom legend: colour-lines for Мессианская линия / Патриархи / Матфей 1 / Лука 3 / Народы /
  Вне среза.
- **Classic (2):** sparse, five collapsed cards in one vertical line (Адам → Ной → Авраам → Давид → Иисус
  Христос) with dashed connectors; huge empty canvas; top search bar + filter chips; bottom-left +/−/fit
  controls; "Показано 5 из 154". **Visually plain** — almost a wireframe.
- **L1 family (3):** genuinely good — a hierarchical tree within the parchment frame: Авраам+Сарра →
  Исаак+Ревекка → Иаков & Исав → Лия, Рахиль → Иуда/Левий/Иосиф/Вениамин; cards carry descriptive
  subtitles, scripture refs; curved "marriage" links; header "Семья Авраама · Быт 12–36 · род обетования ·
  102 в срезе", "← Назад", "Ветвь L1 · раскрытая группа". Footnote honesty: "Агарь, Измаил, Вакла, Зелфа и
  Дина … пока отсутствуют в сертифицированном срезе 154 персон и здесь не домысливаются."
- **L1 tribes radial (4):** Иаков centre (circle with icon, "(Израиль) · 12 сыновей"), 12 sons on a ring with
  small round icon chips, and callout panels («Священническая линия: Левий, Кәаф, Амрам, Моисей, Елеазар»;
  «Мессианская линия: Иуда → Фарес → Есром → Арам → Аминадав → Наассон»). Nice radial composition —
  probably the best "spatial" screen in this candidate.
- **L0 dark (5):** the same L0 on deep charcoal with golden glow; ring/halo around Иисус Христос; legible,
  atmospheric. **This is the "premium" register the owner wants** — and it exists in the #2536 candidate.

**Honest assessment of the #2536 candidate:** a thoughtful, content-rich, integrated 2D/SVG spatial atlas with
an *art direction* (parchment + serif-like display type + gold). Not a "generic graph". The owner's complaint
about the *later* result being a catastrophe is NOT this candidate — this candidate is decent, arguably good.
Whether it meets "beats the references" is a separate judgement (and `VISUAL_NOT_TESTED` for the final).

### 2.2 g09 cycles 24–25 spatial (6–7) — the **mobile** rendering of the later atlas

- **c25 mobile (390, pan state):** vertical stack of large rounded cards, but **content is clipped at the left
  edge**: «…дам» (Адам), «…ой» (Ной), «…ам» (Авраам) — the viewport in a pan state cuts names; some card
  borders cut mid-text. Top row: "От Адама до Иисуса Христа", К Христу →, Эпохи, Навигатор, Мф/Лк, Тур,
  Граф. Bottom bar: ←, "К имени на древе/вниз/вверх" toggle, →, and a **2D / 3D** toggle.
- **c24 mobile (320):** cleaner state — Адам / Допотопные патриархи (Открыть · 14) / "8 поколений" pill /
  Ной / Народы от Ноя (Открыть · 26) / Сим / "8 поколений" / Авраам; all full-width, stacked, legible. Top
  title wraps to two lines ("От Адама до / Иисуса Христа"). Bottom: "К имени на д…" label truncated, 2D/3D
  toggle.

**Observation (mobile):** the spatial view on mobile is essentially a **vertical list** — cards stacked, with
"8 поколений" jumps. It reads more like an accordion/list than a "spatial" experience; the pan state clips
cards. This is real, observed material for the "mobile spatial quality" question — and it supports the
owner's ability to be dissatisfied with the *later* spatial rendering even though #2536 candidate had nicer
compositions.

### 2.3 g09 c22 "classic" 2D graph + detail panel (9)

- Top-of-page honesty banner (red-bordered): "В интерактивный runtime поступает сертифицированное
  publishable-ядро. Незавершённые данные полного исследовательского корпуса не публикуются как установленный
  факт." Then "Библейские родословия" header, search field, filter chips.
- Graph: **boxes with images inside** (!) — Адам/Сийф/Каин cards each contain a faint illustration
  (portrait-like sketch), Hebrew names beneath ("אדם", "שת", "קין"), lifespans "930 лет · AM 0"; small
  triangle connectors. A **side detail panel** "Адам" with: Сотворение / Патриарх chips, "хронология (мт):
  Сын родился в 130 лет, Прожил 930 лет, Рождение: AM 0, Смерть: AM 930", "ЗНАЧЕНИЕ: Первый человек…",
  "СЕМЬЯ: Супруги Ева; Дети Авель, Каин, Сиф", "СВЯЗИ: Отец Адам → Авель … ссылки проверяются".
- So the **classic 2D mode** in the cycle-22 candidate actually had *illustrations in person cards* and a rich
  detail panel. The 2D is more crafted than "boxes with names" — though the graph itself is visually thin
  (large white space, small cards, faint connectors).

### 2.4 SVG-first lab "after" (10–12) — the most polished **2D** material

- **L0 desktop (10):** "Библейский атлас родословий" header with tabs: "L0 Панорама (REF04)", "L1 12 колен
  (REF06)", "L1 Семья Авраама (REF09)", "L1 Мф 1 / Лк 3", "L2 Двойное дерево"; "Ночь / Пергамент" toggle.
  Central: eras as labelled stations (СОТВОРЕНИЕ, ДОПОТОПНЫЙ МИР, ПОСЛЕПОТОПНЫЙ МИР, ПАТРИАРХИ, ЦАРСТВА,
  ВОПЛОЩЕНИЕ) with small caps headers; the spine of key nodes with gold-outlined pills (Адам 930 лет,
  Ной 950 лет, Сим, Авраам 175 лет, Исаак 180 лет, Иаков 147 лет, Иуда, Давид 70 лет, Соломон, Иисус
  Христос); **"Веер · 14 / Веер · 25 / Веер · 102 / Веер · 12 / Веер · 10 / Веер · 3 / Веер · 70 / Веер ·
  42 / Веер · 76"** fan cards with counts; right rail: "ПОИСК ПО 154 ПЕРСОНАМ" (search + "Вне (11)"), list,
  minimap, **КАРТОЧКА ПЕРСОНЫ (ДАВИД)**: Давид / דוד / "Руфь 4:17–22; 2Цар 7; Мф 1:6; Лк 3:31; Деян 13:22" /
  "Имя: возлюбленный", "Царь. Завет о вечном царстве. Предок Христа по обеим линиям", "Родители (1):
  Иессей father · reviewed", "Супруги (1): Вирсавия spouse · reviewed", "Дети (2, все): Нафан father ·
  pending, Соломон father · reviewed"; "Открыть L2 Двойное дерево →". Legend of line colours (Мессианский
  хребет, Линия Матфея 1, Линия Луки 3, Колена / завет (reviewed), Pending / v2-draft) + "СРЕЗ PUBLISHABLE
  · В слое: 154 персон / 181 связей · Полный v2 (draft): 3056 персон / 2053 ребер … · Мф 1 (42) · Лк 3 (76)".
  Footer: "100% + SVG marks: 202 (cap ≤ 1500)".
- **Family L1 desktop (11):** «Авраам и его семья (REF09 · честный срез)» with 4 wives compartments
  (Лия / Рахиль / Валла (v2-draft) / Зелфа (v2-draft)) each a labelled box with the children chips inside
  (Рувим, Симеон, Левий, Иуда, Иссахар, Завулон / Иосиф, Вениамин / Дан, Неффалим / Гад, Асир), dashed
  draft markers, "reviewed" green pills, "pending" orange pills. Right: person card (Иуда) with parents/children
  and "Удел колена на карте (Shvatim) →".
- **Family mobile dark (12):** the whole family diagram scaled to 390px — tiny but complete; dark gold-on-navy
  palette; controls below ("− 100% +", "SVG marks: 144").

**Observation:** this 2D lab is materially more *crafted* than the classic 2D graph: era stations, fan cards,
reviewed/pending provenance chips, a real person card, minimap, legend, honest "срез" stats. It shows the
"quality 2D" register the owner asked for is *reachable* — and it's from a *different agent's lab*, not from
the #2614 3D path.

### 2.5 Anchored Expansion Lab (13)

- "Anchored Expansion Lab — GenealogyEngine L0–L1 · эксперимент Prototype Lab · не Product". L0 overview:
  same spine (Адам → … → Иисус Христос) over era bands, cluster boxes at sides ("Допотопные патриархи …
  сырой TIPNR: 25 · сертифицировано 14", "Народы от Ноя … 25", "Измаильтяне … 0", "Потомки Авраама …
  сырой TIPNR: 764 · сертифицировано 102", "12 колен Израиля … 12", "Дом Давида … 70", "Родословие по
  Матфею … 42", "Родословие по Луке … 76", "Родственники Господни … 6", "Ученики и апостолы … 0"), bottom
  legend ("мессианская линия (хребет)", "связь reviewed", "кластер: сырой TIPNR · сертифицировано"),
  minimap at bottom-right. Top: "Раскрыть семью Иакова", "Свернуть", "← к L1", "Замеры → JSON".
  Same editorial parchment language as the lab.

---

## 3. What this contact sheet *does* and *does not* establish

**Established (viewed):**
- The candidate/prototype lineage (TACTILE #2536, spatial-atlas-lab, anchored-expansion lab, g09 cycles
  21–25) contains **real, art-directed 2D/SVG work**: parchment palette, serif typography, gold line work,
  era stations, fan cards, provenance chips (reviewed/pending), person cards with Hebrew names and
  chronology, minimaps, legends, mobile responsiveness. Some frames are genuinely **good** (TACTILE L0 light/
  dark, L1 family, L1 tribes radial; lab L0; lab family).
- The **"classic" 2D graph** frames are by contrast **plain/thin** (sparse cards, big empty canvas) — though
  the c22 frame does show illustrated person cards + a rich panel.
- The **mobile spatial view (g09 c24/c25)** is a vertical card list with pan-clipping; the "3D" toggle exists
  at the bottom. Nothing in those two frames reads as a "powerful 3D".
- The lab work (2D quality) comes from **lab/prototype paths by other agents** (spatial-atlas-lab,
  anchored-expansion), NOT from the #2614 3D path — consistent with the "other agents' research not turned
  into the product's concept" finding.

**NOT established (kept open):**
- **Final #2614 product frames** (`43fa248f`/`2108034d`): NOT viewed — artifact download EOF, cached zip 0
  bytes. The two g09 c24/c25 pngs are from an earlier cycle; treat them as "near-final candidate", not final.
- The owner's original reference images: **now recovered & viewed** — 10 WebP in the Product repo, see
  `17_owner_references_recovered.md` (the earlier "not in this workspace" note in §3 is superseded).
- **The actual 3D perspective states** (rotated/tilted, the "3D" mode of the later atlas): I did not find
  frames showing the tilted 3D relief state. `UNKNOWN`.
- **Aesthetic verdict vs the owner's bar** ("outstanding, beats references"): I can say the candidate
  material is "decent to good in the 2D/SVG register, thin in the classic graph, list-like on mobile
  spatial". I cannot crown it either way — that needs the final frames (owner references are now viewed,
  `17_owner_references_recovered.md`).
- Anything about **performance** from images (not a visual property).

---

## 4. Consequence for the investigation (delta to earlier docs)

1. The claim "the sandbox has no vision" is **incorrect for images** and is retracted here; the correct
   statement was: *final product frames were unrecoverable; many candidate/prototype frames were available
   and are now inspected*.
2. The "no visual material exists" impression was wrong — there are **~120 genealogy/atlas images** under
   `projects/gb-is-my-strength/**` (TACTILE frames, g09 cycle frames, spatial-atlas-lab before/after,
   anchored-expansion, verification/atlas). They are a usable **prior-implementation contact sheet** for an
   independent reviewer, already in-repo (no new artifacts needed).
3. The owner's phrase "И 2D и 3D реализацию — это шок" most plausibly refers to the **final #2614** state
   (and its 3D/2D modes), which I still cannot see — but the *earlier candidates* I did view are not
   catastrophic; they are decent 2D/SVG work. So the degradation the owner saw happened between these
   candidates and the final #2614 rendering. That is a concrete **question for the visual reviewer**:
   *what changed in the final #2614 that turned decent candidates into a "shock"?*
4. For the **missed-opportunities matrix**: the "SVG-first lab"/"anchored expansion" images show others did
   substantial craft work on the 2D register; none of it became the #2614 3D concept.

**Addendum:** the owner's **original reference images are now recovered and viewed** — 10 WebP in
`docs/design-references/selected/01_genealogy_references/` (see `17_owner_references_recovered.md`). They are
parchment/gold editorial references with portrait medallions. The earlier "owner refs not available" note is
superseded.

Cross-links: `13_visual_verification_package.md` (updated package + protocol), `17_owner_references_recovered.md`, `12_expanded_experiment.md`
(A–F; A = MAX #2614 remains `VISUAL_NOT_TESTED`), `11_reference_study.md` (craft bar), `10_missed_opportunities_matrix.md`.
