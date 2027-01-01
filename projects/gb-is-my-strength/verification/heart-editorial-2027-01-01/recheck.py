"""Проверка наблюдаемых признаков в 24 исходниках «Сердца». Python 3.10+.

python3 recheck.py /путь/к/gb-is-my-strength [--details]
Список ограничен материалами выпуска 017f7b6ee. Смена формата или состава
требует ручного сравнения. Отсутствие фразы не означает исправление.
"""
from argparse import ArgumentParser
from collections import Counter
from hashlib import sha256
from html import unescape
from pathlib import Path
import re
from urllib.parse import urlparse

# Относительные пути нужны, чтобы проверка работала на любой рабочей копии
# и не захватывала статьи других серий.
FILES = """
chto-bibliya-nazyvaet-serdcem/ChtoBibliyaBody.astro
kak-hranit/KakHranitBody.astro
kak-menyaetsya/KakMenyaetsyaBody.astro
krajne/KrajneBody.astro
myslennaya/MyslennayaBody.astro
ne-v-odinochku/NeVOdinochkuBody.astro
novoe-serdce/NovoeSerdceBody.astro
osvobozhdennoe/OsvobozhdennoeBody.astro
religioznoe/ReligioznoeBody.astro
rimlyanam7/Rimlyanam7Body.astro
serdce-hrista/SerdceHristaBody.astro
serdce-iduh/SerdceIDuhBody.astro
serdce-iskushenie/SerdceIskushenieBody.astro
serdce-skorb/SerdceSkorbBody.astro
serdce-sokrovishche/SerdceSokrovishcheBody.astro
serdce-spravochnik/SerdceSpravochnikBody.astro
serdce-telo/SerdceTeloBody.astro
serdce-yazyk/SerdceYazykBody.astro
skrytye-idoly/SkrytyeIdolyBody.astro
sovest/SovestBody.astro
starye-dorozhki/StaryeDorozhkiBody.astro
strah-bozhij/StrahBozhijBody.astro
svoboda-vo-hriste/SvobodaVoHristeBody.astro
tma-na-serdce/TmaNaSerdceBody.astro
""".split()
SIX = {"Myslennaya", "KakMenyaetsya", "Osvobozhdennoe", "SerdceYazyk",
       "SerdceTelo", "SerdceSkorb"}
WATCH = {
    "Sovest": ["лицемерно лгут, сожжены", "смысл сверен по нескольким",
               "личностью прощена", "Все три ошибки", "прижиганием наоборот"],
    "StaryeDorozhki": ["дай вкус", "мера глубины привычки",
                       "назвать грех личностью", "назвать личностью то"],
    "SkrytyeIdoly": ["проповедь, ок. 1855", "большинство комментаторов и лексиконов",
                    "полный текст по изданию не сверялся", "эти люди допустили идолов"],
    "SerdceIDuh": ["Тот же, Кто испытывает сердца", "подглядел",
                   "8:27, 34 (о ходатайстве Христа)", "четыре глагола в прошедшем"],
    "NovoeSerdce": ["Он ждал политического избавления", "Разница между заветами"],
    "Rimlyanam7": ["во мне, то есть в плоти моей, не живёт доброе",
                   "делает меня пленником закона греховного"],
    "ChtoBibliya": ["Помышляйте о горнем"],
    "SerdceHrista": ["закону Божию не покоряется, да и не может"],
    "SerdceSpravochnik": ["полный текст изданий по печатным томам", "Дэвид Кларксон"],
}
WATCH_HEADINGS = ("Твёрдо, но не дубинкой", "Как отличить в себе")


def clean(s):
    return " ".join(unescape(re.sub(r"<[^>]*>", "", s)).split())


def sources(s):
    """Отделить именно библиографию, без блока рекомендованной литературы."""
    starts = list(re.finditer(r'<(section|h2)\b[^>]*\bid=["\']istochniki["\'][^>]*>', s))
    if len(starts) != 1:
        raise ValueError(f"границ источников найдено {len(starts)}")
    a = starts[0]
    end = "</section>" if a[1] == "section" else "</p>"
    i = s.index(end, a.end())
    section = s[a.start():i]
    if "<section" in section[a.end()-a.start():] or (a[1] == "h2" and 'class="sources"' not in section):
        raise ValueError("изменилось устройство библиографии")
    return [unescape(url) for url in re.findall(
        r'<a\b[^>]*?\shref=["\'](https?://[^"\']+)["\']', section, re.I)]


def report(root, detail):
    subset, total, heads, digest, reminders = [], [], Counter(), sha256(), []
    print("Статья | внешние ссылки в источниках | без обложки по gbs2-noimg | заголовки 1/2")
    for rel in FILES:
        file = root / "src/components/article-pilots" / rel
        name = file.name.removesuffix("Body.astro")
        data = file.read_bytes()
        digest.update((rel + "\0").encode() + sha256(data).digest())
        s = data.decode("utf-8")
        try:
            links = sources(s)
        except ValueError as exc:
            raise SystemExit(f"{rel}: {exc}. Нужна ручная проверка.") from exc
        total.extend(links)
        if name in SIX:
            subset.extend(links)
        headings = [clean(m) for m in re.findall(r"<h2\b[^>]*>(.*?)</h2>", s, re.S)]
        counts = [headings.count(h) for h in WATCH_HEADINGS]
        heads.update(headings)
        cover = "да" if "gbs2-noimg" in s else "—"
        print(f"{name} | {len(links)} | {cover} | {counts[0]}/{counts[1]}")
        lines = [clean(line).casefold() for line in s.splitlines()]
        for expr in WATCH.get(name, []):
            hits = [str(n) for n, line in enumerate(lines, 1) if expr.casefold() in line]
            reminders.append((name, ",".join(hits) or "—", expr))
    print("Отпечаток выбранных файлов", digest.hexdigest())
    print("Заголовки", [(h, heads[h]) for h in WATCH_HEADINGS])
    for name, entries in [("Шесть глав", subset), ("Вся выборка", total)]:
        domains = Counter(urlparse(x).netloc.removeprefix("www.") for x in entries)
        print(name, "ссылок", len(entries), "разных URL", len(set(entries)))
        print(domains.most_common(None if detail else 6))
    print("Текстовые ориентиры. Тире означает, что фраза не найдена в одной строке.")
    for name, loc, expr in reminders:
        print(f"{name} {loc} | {expr}")
    print("Требуется заново прочитать абзац и проверить опору. Автоприёмки нет.")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("product", type=Path)
    cli.add_argument("--details", action="store_true")
    args = cli.parse_args()
    report(args.product, args.details)
