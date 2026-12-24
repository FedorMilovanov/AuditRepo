#!/usr/bin/env python3
"""
Read-only current-HEAD re-verification of Editorial Wave E8 candidates (Research #1-#19)
against FedorMilovanov/gb-is-my-strength@main.
Outputs:
  - e8-current-head-summary.json
  - e8-current-head-candidates.jsonl (compliant with AGENT_PROTOCOL.md candidate schema)
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
from pathlib import Path

GB_ROOT = Path("/tmp/gb-current")
OUT_DIR = Path(__file__).resolve().parent
BASE_ANCHOR = "5427d47bc345c7d4cdccd7a6f28f16ceceed89ef"

# Active PR file ownership snapshot (fetched via gh pr view on 2026-12-24)
OPEN_PR_LANES = {
    "PR #2580": [
        "src/components/article-pilots/antisovetov/AntisovetovBody.astro",
        "src/content/articles/anatomiya-padeniya-pyat-stadiy.mdx",
        "src/content/articles/cerkovnaya-disciplina-vlast-granicy-zashchita.mdx",
        "src/content/articles/kogda-uhodit-kogda-ostavatsya.mdx",
        "src/content/articles/nesovershennyy-chelovek-v-nesovershennoy-cerkvi.mdx",
        "src/content/articles/priznaki-zdorovoy-cerkvi.mdx",
        "src/content/articles/sem-tipov-razlichenie-uchiteley.mdx",
        "src/content/articles/teksty-pisaniya-kotorymi-manipuliruyut.mdx",
        "src/content/articles/vernye-i-neizvestnye-zdorovoe-pastyrstvo.mdx",
    ],
    "PR #2509": [
        "src/components/biografii/BiografiiAwakeningSection.astro",
        "src/components/biografii/BiografiiEraSection.astro",
        "src/components/biografii/BiografiiEraStubSection.astro",
        "src/components/biografii/BiografiiMain.astro",
        "src/components/biografii/BiografiiRecentSection.astro",
        "src/pages/biografii/index.astro",
    ],
    "PR #2508": [
        "src/components/hard-texts/HardTextsMain.astro",
        "src/components/hard-texts/HardTextsSeriesMapSection.astro",
    ],
    "PR #2507": [
        "src/components/pastor-series/PastorSeriesCardsSection.astro",
        "src/components/pastor-series/PastorSeriesPageChrome.astro",
    ],
}


def sha256_file(rel_path: str) -> str:
    data = (GB_ROOT / rel_path).read_bytes()
    return hashlib.sha256(data).hexdigest()


def find_line(rel_path: str, needle: str | re.Pattern[str]) -> tuple[int | None, str | None]:
    lines = (GB_ROOT / rel_path).read_text(encoding="utf-8").splitlines()
    for idx, line in enumerate(lines, 1):
        if isinstance(needle, str):
            if needle in line:
                return idx, line.strip()
        else:
            if needle.search(line):
                return idx, line.strip()
    return None, None


def find_all_lines(rel_path: str, needle: str | re.Pattern[str]) -> list[tuple[int, str]]:
    lines = (GB_ROOT / rel_path).read_text(encoding="utf-8").splitlines()
    hits = []
    for idx, line in enumerate(lines, 1):
        if isinstance(needle, str):
            if needle in line:
                hits.append((idx, line.strip()))
        else:
            if needle.search(line):
                hits.append((idx, line.strip()))
    return hits


def pr_overlap(rel_path: str) -> str:
    lanes = [pr for pr, files in OPEN_PR_LANES.items() if rel_path in files]
    return ", ".join(lanes) if lanes else "none"


def get_content_diff(head_sha: str) -> tuple[list[str], str]:
    has_base = (
        subprocess.run(
            ["git", "-C", str(GB_ROOT), "cat-file", "-e", f"{BASE_ANCHOR}^{{commit}}"],
            capture_output=True,
        ).returncode
        == 0
    )
    if has_base:
        diff_content = subprocess.check_output(
            ["git", "-C", str(GB_ROOT), "diff", "--name-only", f"{BASE_ANCHOR}..HEAD", "--", "src/", "data/", "karty/", "public/"],
            text=True,
        ).strip()
        return (diff_content.splitlines() if diff_content else []), "git_local_diff"

    res = subprocess.run(
        [
            "gh", "api",
            f"repos/FedorMilovanov/gb-is-my-strength/compare/{BASE_ANCHOR}...{head_sha}",
            "--jq", "[.files[]?.filename] | .[]",
        ],
        capture_output=True,
        text=True,
    )
    if res.returncode == 0:
        prefixes = ("src/", "data/", "karty/", "public/")
        files = [f for f in res.stdout.splitlines() if f.startswith(prefixes)]
        return files, "gh_api_compare"
    return [], "shallow_clone_unavailable"


def main() -> None:
    head_sha = subprocess.check_output(["git", "-C", str(GB_ROOT), "rev-parse", "HEAD"], text=True).strip()
    diff_files, diff_method = get_content_diff(head_sha)

    static_routes = sorted(
        str(p.relative_to(GB_ROOT / "src/pages"))
        for p in (GB_ROOT / "src/pages").rglob("*.astro")
    )
    mdx_files = sorted(
        str(p.relative_to(GB_ROOT))
        for p in (GB_ROOT / "src/content/articles").glob("*.mdx")
    )

    records = []

    def add_check(
        cid: str,
        rel_path: str,
        route: str,
        pattern: str | re.Pattern[str],
        observation: str,
        evidence_class: str,
        severity: str,
        crosswalk: str,
        disposition: str,
        owner_action: str,
    ) -> None:
        hits = find_all_lines(rel_path, pattern)
        file_sha = sha256_file(rel_path)
        overlap = pr_overlap(rel_path)
        if hits:
            line_nums = [h[0] for h in hits]
            excerpt = hits[0][1][:220]
            currency = f"Current at exact anchor ({len(hits)} hit(s) at lines {line_nums[:10]})"
            confidence = "Confirmed"
        else:
            line_nums = []
            excerpt = ""
            currency = "Not found / possibly fixed on current HEAD"
            confidence = "Disproved"

        records.append({
            "id": cid,
            "product_anchor": f"{head_sha} (main)",
            "owner_surface": f"{rel_path} ({route}), lines {line_nums[:10]}",
            "owner_file_sha256": file_sha,
            "open_pr_overlap": overlap,
            "observation": observation,
            "evidence": f"hits={len(hits)}, lines={line_nums[:10]}, sample={excerpt!r}",
            "evidence_class": evidence_class,
            "severity": severity,
            "confidence": confidence,
            "currency": currency,
            "duplicate_crosswalk": crosswalk,
            "disposition": disposition,
            "owner_next_action": owner_action,
        })

    # 1. Research #1 - Kod Da Vinchi
    add_check(
        "E8-KDV-01",
        "src/components/article-pilots/kod-da-vinchi/KodDaVinchiSectionLie3.astro",
        "/articles/kod-da-vinchi/",
        "Кумран",
        "Синтаксическая/композиционная вставка про Кумран внутрь лицевой стороны карточки «Ложь №3».",
        "Source fact",
        "Medium (editorial coherence / card layout)",
        "none found after search",
        "Proposal / editorial",
        "Content lane: перенести упоминание Кумрана из лицевой стороны карточки в профильный раздел.",
    )
    add_check(
        "E8-KDV-02",
        "src/components/article-pilots/kod-da-vinchi/KodDaVinchiSectionFeminine.astro",
        "/articles/kod-da-vinchi/",
        "вторичные сводки здесь не нужны",
        "Утечка редакторских пометок ('вторичные сводки здесь не нужны' и др.) в сносках статьи «Код да Винчи».",
        "Source fact",
        "Medium (reader-facing pipeline leak)",
        "GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK",
        "Duplicate",
        "Research-leak lane: сверить #sources и сноску 8 против MASTER owner.",
    )

    # 2. Research #3 - Krajne
    add_check(
        "E8-KIS-01",
        "src/components/article-pilots/krajne/KrajneBody.astro",
        "/articles/krajne-li-isporcheno-serdce/",
        "оскверняющей силы",
        "Подмена трактата Оуэна (Mortification ch. 2 приписан Of Indwelling Sin) и смысловой перевод 'indwelling power of sin' как 'оскверняющей силы'.",
        "Primary-source fact",
        "High (theological/citation accuracy)",
        "none found after search",
        "Admit (editorial/primary-source)",
        "Heart series content lane: восстановить точную атрибуцию Owen Mortification ch. 2 и перевод.",
    )
    add_check(
        "E8-KIS-02",
        "src/components/article-pilots/krajne/KrajneBody.astro",
        "/articles/krajne-li-isporcheno-serdce/",
        "Третья ошибка",
        "Повторённый подзаголовок 'Третья ошибка' подряд.",
        "Source fact",
        "Medium (editorial structure)",
        "none found after search",
        "Admit (editorial)",
        "Heart series content lane: исправить нумерацию/удалить дубль подзаголовка.",
    )
    add_check(
        "E8-KIS-03",
        "src/components/article-pilots/krajne/KrajneBody.astro",
        "/articles/krajne-li-isporcheno-serdce/",
        re.compile(r"(pp\.|Pp\.)\s*477–480"),
        "Путаница номеров параграфов Бавинка (§§ 477–480) с номерами страниц ('pp. 477–480' / 'Pp. 477–480').",
        "Primary-source fact",
        "Medium (bibliographic locator error)",
        "none found after search",
        "Admit (editorial/primary-source)",
        "Heart series content lane: заменить ссылки страниц на разделы/параграфы или точные страницы издания.",
    )

    # 3. Research #4 & #12 - John Gill
    add_check(
        "E8-GILL4-01",
        "src/components/article-pilots/gill-part4/GillPart4ArticleBody.astro",
        "/articles/dzhon-gill-chast-4-ekzeget/",
        re.compile(r"\[21;\s*12\]"),
        "Сырой маркер '[21; 12]' в публичной прозе Части IV о Джоне Гилле.",
        "Source fact",
        "Medium (unrendered citation/scaffold artifact)",
        "AQ-10 / Wave 1 editorial triage item #5",
        "Admit (editorial)",
        "Gill series content lane: заменить [21; 12] на явные ссылки или сноски.",
    )
    add_check(
        "E8-GILL4-02",
        "src/components/article-pilots/gill-part4/GillPart4ArticleBody.astro",
        "/articles/dzhon-gill-chast-4-ekzeget/",
        "116b",
        "Фантомная талмудическая ссылка 'Shabbat, 116b' в библиографии Части IV.",
        "Primary-source fact",
        "Medium (bibliographic error)",
        "none found after search",
        "Admit (editorial/primary-source)",
        "Gill series content lane: удалить или подтвердить точную цитацию Shabbat 116b.",
    )
    add_check(
        "E8-GILL-01",
        "src/components/article-pilots/gill-part2/GillPart2ArticleBody.astro",
        "/articles/dzhon-gill-chast-2-uchenyi/",
        "«особые» баптисты",
        "Калька перевода 'particular Baptists' как '«особые» баптисты' и внутреннее противоречие вокруг цитаты Уэсли/Солтерс-Холла.",
        "Source fact",
        "High (terminological & internal consistency)",
        "none found after search",
        "Admit (editorial)",
        "Gill series content lane: унифицировать термин 'партикулярные баптисты' и устранить внутреннее противоречие в Part 2.",
    )
    add_check(
        "E8-GILL-02",
        "src/components/article-pilots/gill-series/gillLearningData.ts",
        "/articles/dzhon-gill-*",
        "correctIndex: 0",
        "Предсказуемость квиза Гилла: проверка распределения correctIndex: 0 в gillLearningData.ts.",
        "Source fact",
        "Low-Medium (pedagogical UX)",
        "none found after search",
        "Optional / WORK_QUEUE",
        "Gill series lane: перемешать варианты ответов в gillLearningData.ts.",
    )
    add_check(
        "E8-GILL-03",
        "src/components/article-pilots/gill-part3/GillPart3ArticleBody.astro",
        "/articles/dzhon-gill-chast-3-nasledie/",
        "1730 году",
        "Смещение/подмена полемики с Э. Коллинзом (1727–1728) и Лайм-Стритских лекций (1730) в Части III.",
        "Primary-source fact",
        "High (historical chronology)",
        "none found after search",
        "Admit (editorial/primary-source)",
        "Gill series content lane: развести даты 1727–1728 и 1730–1731 в тексте и аппарате.",
    )

    # 4. Research #5 - Hermenevtika
    add_check(
        "E8-HRM-01",
        "src/components/article-pilots/hermenevtika/HermenevtikaPageHead.astro",
        "/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/",
        re.compile(r"экзегезу.*эйзегезы"),
        "Грамматический сбой 'между экзегезу и эйзегезы' в бонусном квизе.",
        "Source fact",
        "Medium (reader-facing Russian grammar)",
        "GBS-HERMENEUTIKA-TRANSLATION-AND-COPY-QUALITY",
        "Duplicate (narrowed residue under existing MASTER)",
        "Hermenevtika editorial owner: исправить падежи и завершить полную сверку по TMSJ 27/2.",
    )
    add_check(
        "E8-HRM-02",
        "src/components/article-pilots/hermenevtika/HermenevtikaBody.astro",
        "/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/",
        "Быт. 32:25–30",
        "Опечатка ссылки 'Быт. 32:25–30' вместо 'Быт. 32:24–30' и массовый сбой разделения прозы/сносок с №66.",
        "Primary-source fact",
        "High (translation fidelity & scripture locator)",
        "GBS-HERMENEUTIKA-TRANSLATION-AND-COPY-QUALITY",
        "Duplicate (execution of existing MASTER closure boundary)",
        "Hermenevtika editorial owner: провести полную поабзацную сверку с Chou (TMSJ 27/2, 2016: 113–139).",
    )

    # 5. Research #6 - Rimlyanam 7
    add_check(
        "E8-RIM7-01",
        "src/components/article-pilots/rimlyanam7/Rimlyanam7Body.astro",
        "/articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy/",
        re.compile(r"требующих сверки локатора|не приводятся без сверки локатора"),
        "Прямая утечка внутреннего конвейера проверки источников в публичный #istochniki.",
        "Source fact",
        "High (reader-facing pipeline leak)",
        "GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK",
        "Duplicate (current manifestation on HEAD)",
        "Research-leak / Heart lane: удалить служебные оговорки из #istochniki.",
    )
    add_check(
        "E8-RIM7-02",
        "src/components/article-pilots/rimlyanam7/Rimlyanam7Body.astro",
        "/articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy/",
        "Здесь важно обе стороны",
        "Ошибка согласования 'Здесь важно обе стороны' и непереведённые английские слова ('Total defeat.' и др.).",
        "Source fact",
        "Medium (Russian copy quality)",
        "none found after search",
        "Admit (editorial)",
        "Heart series content lane: исправить согласование и перевести фрагменты.",
    )

    # 6. Research #8 & #9 - Pastor series (Antisovetov & Diotrophes)
    add_check(
        "E8-DIO-01",
        "src/components/article-pilots/diotrophes/DiotrophesDraft.astro",
        "/articles/diotrefy-nashego-vremeni/",
        "Одинокая кафедра",
        "Неверный alt 'Одинокая кафедра' у иллюстрации mirror.webp (фактически служитель с посохом смотрит в зеркало и видит себя в короне).",
        "Source fact",
        "Medium (accessibility / alt-text accuracy)",
        "none found after search",
        "Admit (editorial/a11y)",
        "Pastor series lane: синхронизировать alt с точным описанием из PageHead.",
    )
    add_check(
        "E8-DIO-02",
        "src/components/article-pilots/diotrophes/DiotrophesDraft.astro",
        "/articles/diotrefy-nashego-vremeni/",
        "PUBLICATION_HOLD",
        "Утечка служебных статусов PUBLICATION_HOLD / RESEARCH_HOLD в черновике/реестрах Diotrophes.",
        "Source fact",
        "High (reader-facing pipeline leak)",
        "GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK",
        "Duplicate (current manifestation on HEAD)",
        "Pastor series / research-leak lane: заменить PUBLICATION_HOLD/RESEARCH_HOLD на публичную читательскую формулировку.",
    )
    add_check(
        "E8-ANT-01",
        "src/components/article-pilots/antisovetov/AntisovetovBody.astro",
        "/articles/20-antisovetov-pastoru/",
        "негодование на себя",
        "Искажение Синодального текста 2 Кор. 7:11 в strategicMapData['20'] ('негодование на себя' вместо 'на виновного', и 'какую произвело... усердие').",
        "Primary-source fact",
        "High (Scripture quotation corruption)",
        "none found after search (file touched by open PR #2580)",
        "Hold / handoff to PR #2580 or follow-up",
        "Pastor series lane (coordinate with PR #2580): восстановить точный Синодальный текст 2 Кор. 7:11.",
    )
    add_check(
        "E8-ANT-02",
        "src/components/article-pilots/antisovetov/AntisovetovPageHead.astro",
        "/articles/20-antisovetov-pastoru/",
        "Иак. 5:16",
        "Отсылка в бонусном квизе (bq) к стихам/словам, отсутствующим в самой статье.",
        "Source fact",
        "Medium (quiz-to-article alignment)",
        "none found after search",
        "Admit (editorial)",
        "Pastor series lane: согласовать бонусный квиз с текстом AntisovetovBody.astro.",
    )

    # 7. Research #10 - Nagornaya
    add_check(
        "E8-NAG-01",
        "src/components/nagornaya/chast-3/NagornayaChast3MainShell.astro",
        "/nagornaya/chast-3/",
        "восточно-ортодоксальной",
        "Калька 'восточно-ортодоксальной традицией' (Eastern Orthodox вместо 'исторической ортодоксии').",
        "Source fact",
        "High (doctrinal/historical term distortion)",
        "none found after search",
        "Admit (editorial)",
        "Nagornaya lane: заменить кальку на корректный богословский термин.",
    )
    add_check(
        "E8-NAG-02",
        "src/components/nagornaya/chast-4/NagornayaChast4MainShell.astro",
        "/nagornaya/chast-4/",
        "1017",
        "Неверная дата/атрибуция проповеди Сперджена (#1208 от 20.12.1874 vs #1017 22.10.1871/17.11.1871) и отсутствие библиографии при 35 висячих сносках.",
        "Primary-source fact",
        "High (citation integrity & dangling footnotes)",
        "none found after search",
        "Admit (editorial/primary-source)",
        "Nagornaya lane: исправить атрибуцию Сперджена и добавить #sources к chast-4.",
    )
    add_check(
        "E8-NAG-03",
        "src/components/nagornaya/chast-5/NagornayaChast5MainShell.astro",
        "/nagornaya/chast-5/",
        "Some Thoughts on спасение с признанием Господства",
        "След глобальной автозамены в английском названии книги ('Some Thoughts on спасение с признанием Господства').",
        "Source fact",
        "Medium (mixed-language/broken bibliography title)",
        "SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE",
        "Admit (editorial)",
        "Nagornaya lane: восстановить оригинальное английское название 'Some Thoughts on Lordship Salvation' (или оформить корректно).",
    )

    # 8. Research #11 - Heart Series (remaining 22 routes)
    add_check(
        "E8-HRT-01",
        "src/components/article-pilots/chto-bibliya-nazyvaet-serdcem/ChtoBibliyaBody.astro",
        "/articles/chto-bibliya-nazyvaet-serdcem/",
        "Хартия S48–S49",
        "Утечка внутреннего пайплайна ('Хартия S48–S49', 'Level A', 'поисковым прогоном') в #istochniki серии о сердце.",
        "Source fact",
        "High (reader-facing pipeline leak)",
        "GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK",
        "Duplicate (current manifestation across Heart series)",
        "Heart series lane: вычистить служебные маркеры пайплайна во всех #istochniki серии.",
    )
    add_check(
        "E8-HRT-02",
        "src/components/article-pilots/skrytye-idoly/SkrytyeIdolyBody.astro",
        "/articles/skrytye-idoly-serdca/",
        "ок. 1855",
        "Анахронизм Чалмерса (ок. 1855 при смерти Томаса Чалмерса в 1847 г.).",
        "Primary-source fact",
        "Medium (historical date error)",
        "none found after search",
        "Admit (editorial/primary-source)",
        "Heart series lane: исправить дату проповеди Чалмерса (1816/1822, не ок. 1855).",
    )

    # 9. Research #13 - Pastor series II-IX + hub
    add_check(
        "E8-PAS-01",
        "src/content/articles/sem-tipov-razlichenie-uchiteley.mdx",
        "/articles/sem-tipov-razlichenie-uchiteley/",
        "Здоровье церкви",
        "Устаревший подзаголовок серии 'Здоровье церкви' под 'Тёмная сторона кафедры'.",
        "Source fact",
        "Medium (editorial series metadata)",
        "none found after search (file touched by open PR #2580)",
        "Hold / handoff to PR #2580",
        "Pastor series lane (PR #2580): удалить устаревшее название 'Здоровье церкви'.",
    )
    add_check(
        "E8-PAS-02",
        "src/components/pastor-series/PastorSeriesStatsSection.astro",
        "/pastor-series/",
        "минута",
        "Несогласованное склонение '157 минута' на хабе /pastor-series/.",
        "Source fact",
        "Low-Medium (Russian UI morphology)",
        "none found after search",
        "Admit (editorial/UI)",
        "Pastor hub lane: подключить корректное русское склонение ('минут').",
    )
    add_check(
        "E8-PAS-03",
        "src/components/pastor-series/PastorSeriesCardsSection.astro",
        "/pastor-series/",
        "og-20-antisovetov-pastoru.webp",
        "Карточка «Досье A» на /pastor-series/ использует обложку Части I (og-20-antisovetov-pastoru.webp) вместо имеющейся og-diotrefy-nashego-vremeni.webp.",
        "Source fact",
        "Low-Medium (visual asset mismatch)",
        "none found after search (file touched by open PR #2507)",
        "Hold / handoff to PR #2507",
        "Pastor hub lane (PR #2507): переключить обложку карточки Досье A.",
    )

    # 10. Research #14 - Apostasy series
    add_check(
        "E8-APO-01",
        "src/components/article-pilots/apostasy-series/apostasyLearningData.ts",
        "/articles/otstuplenie-*",
        "correctIndex: 0",
        "Предсказуемый квиз в серии «Отступники» (28/30 ответов имеют correctIndex: 0) и несклонённое 'Кранмер'.",
        "Source fact",
        "Medium (pedagogical UX & Russian grammar)",
        "none found after search",
        "Admit (editorial/UI)",
        "Apostasy lane: перемешать индексы ответов и просклонять 'Кранмера'.",
    )
    add_check(
        "E8-APO-02",
        "src/content/articles/kogda-chelovek-uhodit-ot-very.mdx",
        "/articles/kogda-chelovek-uhodit-ot-very/",
        "doctrinal authority",
        "Утечка внутренней директивы 'TGC не используется как самостоятельный doctrinal authority' в публичном #sources (также в otstuplenie-chto-govorit-bibliya и petr-i-iuda).",
        "Source fact",
        "High (reader-facing pipeline leak)",
        "GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK",
        "Duplicate (current manifestation on HEAD)",
        "Apostasy / research-leak lane: перефразировать или убрать внутреннюю директиву TGC в статьях серии.",
    )
    add_check(
        "E8-APO-03",
        "src/content/articles/otstuplenie-chto-govorit-bibliya.mdx",
        "/articles/otstuplenie-chto-govorit-bibliya/",
        "Пс. 78",
        "Масоретская нумерация Пс. 78 и 106 вместо принятой на сайте синодальной (77/105).",
        "Primary-source fact",
        "Medium (Bible numbering consistency)",
        "none found after search",
        "Admit (editorial)",
        "Apostasy lane: привести нумерацию псалмов к Синодальному стандарту (с оговоркой в скобках при необходимости).",
    )

    # 11. Research #15 - Teen series
    add_check(
        "E8-TEEN-01",
        "src/content/articles/vzroslyy-rebenok-doma-dengi-pomoshch-posledstviya.mdx",
        "/articles/vzroslyy-rebenok-doma-dengi-pomoshch-posledstviya/",
        "которых ты на самом деле не веришь",
        "Грамматический сбой управления 'духовных слов, которых ты на самом деле не веришь' (пропущен предлог 'в' -> 'в которые').",
        "Source fact",
        "High (visible grammar error)",
        "none found after search",
        "Admit (editorial)",
        "Teen series lane: исправить на 'в которые ты на самом деле не веришь'.",
    )
    add_check(
        "E8-TEEN-02",
        "src/content/articles/podrostok-za-kadrom-chto-delat-tserkvi.mdx",
        "/articles/podrostok-za-kadrom-chto-delat-tserkvi/",
        "Контроль формулировок",
        "Публичный многопунктный блок '### Контроль формулировок' в #sources.",
        "Source fact",
        "Medium (reader-facing audit checklist)",
        "GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK",
        "Duplicate (editorial/scaffold boundary)",
        "Teen series lane: убрать/свернуть чек-лист 'Контроль формулировок' из читательского подвала.",
    )

    # 12. Research #16 - Baptists of Russia (PR #2292 is now MERGED on main!)
    add_check(
        "E8-BCH-01",
        "src/components/baptisty-rossii/BaptistyRossiiPeterburgskayaLiniyaBody.astro",
        "/baptisty-rossii/peterburgskaya-liniya/",
        "Николая Воронина",
        "Ошибочное имя основоположника 'Николая Воронина' вместо Никиты Исаевича Воронина (после merge PR #2292).",
        "Primary-source fact",
        "High (historical factual error)",
        "Former PR #2292 lane (now MERGED; defect persists on HEAD)",
        "Admit (editorial/factual)",
        "Baptists of Russia lane (no open PR lock): заменить 'Николая Воронина' на 'Никиту Воронина' (Никиты Исаевича Воронина).",
    )
    add_check(
        "E8-BCH-02",
        "src/components/baptisty-rossii/BaptistyRossiiNochNaKureBody.astro",
        "/baptisty-rossii/noch-na-kure/",
        "А. М. Деляков",
        "Ошибочные инициалы 'А. М. Деляков' вместо Якова Деляковича Делякова (Я. Д. Деляков) и опечатка 'в всю историю'.",
        "Primary-source fact",
        "High (historical factual error & Russian spelling)",
        "Former PR #2292 lane (now MERGED; defect persists on HEAD)",
        "Admit (editorial/factual)",
        "Baptists of Russia lane: исправить 'А. М. Деляков' -> 'Я. Д. Деляков' и 'в всю историю' -> 'во всю историю'.",
    )
    add_check(
        "E8-BCH-03",
        "src/components/baptisty-rossii/BaptistyRossiiPeterburgskayaLiniyaBody.astro",
        "/baptisty-rossii/peterburgskaya-liniya/",
        re.compile(r"Для будущих волн|Исследовательский корпус проекта"),
        "Утечка внутреннего исследовательского бэклога ('Для будущих волн книги...', 'Исследовательский корпус проекта...') на живом main после merge PR #2292.",
        "Source fact",
        "High (reader-facing pipeline leak)",
        "GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK (current HEAD regression/persistence)",
        "Duplicate (manifestation on HEAD in newly audited chapter)",
        "Baptists of Russia / research-leak lane: удалить внутренние пометки бэклога.",
    )

    # 13. Research #17 - Journal
    add_check(
        "E8-JRN-01",
        "src/components/journal/G3HistoryArticle.astro",
        "/journal/dossiers/g3/history/",
        "{sources.length} источников",
        "Сбой согласования числительного в боковой панели: при 33 источниках рендерится '33 источников' вместо '33 источника'.",
        "Source fact",
        "Medium (visible Russian UI grammar)",
        "none found after search",
        "Admit (editorial/UI)",
        "Journal lane: добавить функцию русского склонения числительных.",
    )
    add_check(
        "E8-JRN-02",
        "src/components/journal/G3HistoryFeature.astro",
        "/journal/dossiers/g3/history/",
        "Исайе",
        "Нестандартное написание 'Исайе 52–53' вместо принятого синодального 'Исаие/Исаии'.",
        "Source fact",
        "Low (orthographic consistency)",
        "none found after search",
        "Optional / WORK_QUEUE",
        "Journal lane: выровнять написание имени пророка.",
    )

    # 14. Research #18 - Konfessii
    add_check(
        "E8-KON-01",
        "_build-tools/konfessii-baptizm/reconciled-app/src/data/history/unresolved.ts",
        "/konfessii/russkij-baptizm/",
        "7–10 тыс.",
        "Противоречие объёма Pashkov Papers ('7–10 тыс. документов' vs точные 3017 ед. в PeterburgskayaLiniyaBody.astro:161) и служебные заметки сверки.",
        "Primary-source fact",
        "Medium (cross-section factual contradiction & pipeline notes)",
        "GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK",
        "Admit / deduplicate",
        "Konfessii lane: согласовать 3017 единиц и убрать внутренние пометки.",
    )
    add_check(
        "E8-KON-02",
        "_build-tools/konfessii-baptizm/reconciled-app/src/data/history/origins.ts",
        "/konfessii/russkij-baptizm/",
        "Питтская",
        "Опечатка/калька 'Питтская/Пашковская' в данных 3D-карты.",
        "Source fact",
        "Medium (factual/terminological corruption)",
        "none found after search",
        "Admit (editorial)",
        "Konfessii lane: исправить 'Питтская' и пересобрать 3D-приложение.",
    )

    # 15. Research #19 - Hubs & Showcases
    add_check(
        "E8-HUB-01",
        "src/components/home/HomeSections/Publications.astro",
        "/",
        "В разработке",
        "Давно опубликованные серии /hard-texts/ (228 мин ядра) и /pastor-series/ (157/192 мин) на главной / помечены как 'Новая серия' / 'В разработке' с устаревшим временем 50 / 40+ мин.",
        "Source fact",
        "High (misleading flagship showcase metadata)",
        "SYS-SERIES-DISCOVERY-CURRENT-AUTHORITY / SYS-READING-TIME-PROGRESS-AUTHORITY",
        "Admit (crosswalked to series discovery)",
        "Home / series-discovery lane: обновить статусы и время чтения обеих серий на главной.",
    )
    add_check(
        "E8-HUB-02",
        "src/components/home/HomeSections/Publications.astro",
        "/",
        "otstuplenie-ot-very-iuda-evreyam-6",
        "Дублирование карточки /hard-texts/otstuplenie-ot-very-iuda-evreyam-6/ в #publikacii и #razbor (Refutations.astro) на /.",
        "Source fact",
        "Low-Medium (showcase duplication)",
        "PR #2217 historical wave 36 context",
        "Owner decision / optional",
        "Home editorial owner: подтвердить, нужен ли двойной вывод одной статьи на /.",
    )
    add_check(
        "E8-HUB-03",
        "src/components/biografii/BiografiiRecentSection.astro",
        "/biografii/",
        "Body of Divinity (9 томов)",
        "Ложный alt 'Body of Divinity (9 томов)' (9 томов имеет комментарий Exposition, а Body of Divinity — 3 тома) + инверсия Части III/IV Гилла на /biografii/.",
        "Primary-source fact",
        "Medium (factual alt error & part numbering inversion)",
        "AQ-10; file touched by open PR #2509",
        "Hold / handoff to PR #2509",
        "Biografii lane (coordinate with PR #2509): исправить alt на Exposition (9 томов) и решить судьбу инверсии III/IV.",
    )

    # Additional programmatic quiz/data checks on current HEAD
    gill_q = (GB_ROOT / "src/components/article-pilots/gill-series/gillLearningData.ts").read_text(encoding="utf-8")
    gill_idx = re.findall(r"correctIndex:\s*(\d+)", gill_q)
    apo_q = (GB_ROOT / "src/components/article-pilots/apostasy-series/apostasyLearningData.ts").read_text(encoding="utf-8")
    apo_idx = re.findall(r"correctIndex:\s*(\d+)", apo_q)

    summary = {
        "product_repo": "FedorMilovanov/gb-is-my-strength",
        "base_e8_anchor": BASE_ANCHOR,
        "current_main_head": head_sha,
        "content_diff_method": diff_method,
        "content_diff_files_between_5427d47b_and_head": diff_files,
        "static_pages_count": len(static_routes),
        "mdx_files_count": len(mdx_files),
        "checks_total": len(records),
        "checks_confirmed_current": sum(1 for r in records if r["confidence"] == "Confirmed"),
        "checks_disproved_or_fixed": sum(1 for r in records if r["confidence"] != "Confirmed"),
        "checks_with_open_pr_overlap": sum(1 for r in records if r["open_pr_overlap"] != "none"),
        "quiz_distributions": {
            "gillLearningData.ts": {str(k): gill_idx.count(str(k)) for k in sorted(set(gill_idx))},
            "apostasyLearningData.ts": {str(k): apo_idx.count(str(k)) for k in sorted(set(apo_idx))},
        },
    }

    (OUT_DIR / "e8-current-head-summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    with (OUT_DIR / "e8-current-head-candidates.jsonl").open("w", encoding="utf-8") as fh:
        for r in records:
            fh.write(json.dumps(r, ensure_ascii=False) + "\n")

    print(json.dumps(summary, ensure_ascii=False, indent=2))
    for r in records:
        if r["confidence"] != "Confirmed":
            print("NOT CONFIRMED:", r["id"], r["owner_surface"])


if __name__ == "__main__":
    main()
