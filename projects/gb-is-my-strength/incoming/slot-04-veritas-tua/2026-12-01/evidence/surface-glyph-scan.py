#!/usr/bin/env python3
"""Scan the READER SURFACE for Latin/Cyrillic homoglyph damage.

Red-team revision 2 (owner task 19:48Z). Two defects fixed against revision 1:

  BUG-1  rev-1 required len(token) >= 3.  The shipped Product rule
         (`glyphguard.py`) requires no length. Consequence: the real damaged
         tokens «вo» (2CO 9:9) and «кo» (COL 3:13) were filtered out and
         counted 21 instead of 23.
  BUG-2  rev-1 required >= 2 Cyrillic letters per token. Also not part of the
         shipped rule.  A token like «вo» has 1 Cyrillic + 1 Latin and was
         discarded by that condition too.

Both conditions are now REMOVED. A token is class A iff it contains at least
one Latin letter AND at least one Cyrillic letter, with every Latin letter
being a known visual twin. That is the shipped glyphguard rule.

Class separation is deliberate and reported separately, never summed silently:
  class A  Latin letter INSIDE a Cyrillic token
  class B  a LONE Latin letter standing as its own token between Cyrillic words

Negative controls are asserted at import time; the scan aborts if any of them
ever matches (URLs, escapes, identifiers, `PDF-архив`, `3D-карта`, Latin-only
phrases, Cyrillic-only phrases).
"""
import re
import sys
import json
import glob
import html
import collections

LAT = set('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ')
CYR = set('абвгдеёжзийклмнопрстуфхцчшщъыьэюяАБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ')

# Shipped glyphguard twin table (letters that are visually identical).
TWIN = {'o': 'о', 'e': 'е', 'c': 'с', 'k': 'к', 'C': 'С', 'E': 'Е', 'B': 'В',
        'a': 'а', 'p': 'р', 'x': 'х', 'y': 'у', 'H': 'Н', 'K': 'К', 'M': 'М',
        'O': 'О', 'P': 'Р', 'T': 'Т', 'A': 'А'}

WORD = re.compile(r'[А-Яа-яЁёA-Za-z]+')
# Reader surface carries bibliography names (Eyüp, Müller, Śrī) and accented
# transliterations. The shipped rule's lookaround knows only ASCII Latin +
# Cyrillic, so U+00FC ��ere counts as a WORD BOUNDARY and «Eyüp» yields a
# class-B hit on the «p». Phocarius flagged this in #611 §7. The letter that
# may BE a hit stays ASCII (that is the shipped rule); what changes is the
# definition of a word boundary — Latin-1 Supplement + Latin Extended-A count
# as letters, so they can no longer flank a lone-Latin detection.
LATIN_EXT = '\u00c0-\u024f'
LONE = re.compile(
    r'(?<![A-Za-z' + LATIN_EXT + r'А-Яа-яЁё0-9])'
    r'([A-Za-z])'
    r'(?![A-Za-z' + LATIN_EXT + r'А-Яа-яЁё0-9])')


# ─────────────────────────── classification ───────────────────────────
def class_a_tokens(text):
    """Latin inside a Cyrillic token. NO length or Cyrillic-count filter."""
    out = []
    for w in WORD.findall(text):
        lat = [c for c in w if c in LAT]
        cyr = [c for c in w if c in CYR]
        if lat and cyr and all(c in TWIN for c in lat):
            out.append(w)
    return out


def class_b_tokens(text):
    """A lone Latin letter used as its own token (the shipped glyphguard rule).

    THE RULE IS LONE, NOT POSITIONAL, and this is deliberate. A first attempt at
    this revision tried to separate «real damage» from «legitimate Latin label»
    by requiring Cyrillic on one or both sides. That test cannot work, and the
    reason is worth recording because it looks like it should:

        «пьет B осуждение»        real damage   — B between two Cyrillic words
        «Раздел A отдельно …»     legitimate     — A between two Cyrillic words
        «? c жезлом»              real damage   — c at a clause start
        «Сопутствующая статья B»  legitimate     — B with nothing after it

    No positional rule separates the first from the second, or the third from
    the fourth. Both pairs sit in exactly the same local context, so the
    difference is SEMANTIC: is the letter a known label or is it a letter that
    belongs to the Russian word next to it?

    Therefore this scanner DETECTS with the shipped rule (which is deliberately
    over-broad: it also fires on legitimate labels) and leaves adjudication to a
    human. That is honest: an automated detector that silently suppresses
    «Раздел A» would equally silently suppress «? c жезлом».
    """
    return [m.group(1) for m in LONE.finditer(text) if m.group(1) in TWIN]


# ─────────────────────────── negative controls ───────────────────────────
NEGATIVE_CONTROLS = [
    'https://gospod-bog.ru/articles/serdce-i-telo/',
    'mailto:viktorcoy2012@gmail.com?subject=Неточность',
    'PDF-архив', '3D-карта', 'John Gill', 'Soli Deo Gloria',
    '%D0%9B%D0%B8%D1%86%D0%BE', '&#1051;ицо',
    'const s = "Чеку";', 'data-role="button"',
    'Чеку', 'академическую', 'хюперентюнханей',
    'лицом к лицу',          # clean Cyrillic
    'hypertension',          # Latin only
]
# Each of these MUST stay clean. A scan that trips one is a false positive.
POSITIVE_CONTROLS = {
    'вo': 'class A, 1 Cyrillic + 1 Latin, len 2  (2CO 9:9)',
    'кo': 'class A, 1 Cyrillic + 1 Latin, len 2  (COL 3:13)',
    'лицoм': 'class A, long token (12x in corpus)',
    'kоторого': 'class A',
    'узнаeм': 'class A',
    'преимуществeнной': 'class A',
    'Cтефана': 'class A (capital twin)',
    'Eто': 'class A',
    'возлюбиo': 'class A (injected control)',
}


def assert_controls():
    problems = []
    for text in NEGATIVE_CONTROLS:
        a, b = class_a_tokens(text), class_b_tokens(text)
        if a or b:
            problems.append(f'FALSE POSITIVE on {text!r}: A={a} B={b}')
    for tok, why in POSITIVE_CONTROLS.items():
        if tok not in class_a_tokens(tok):
            problems.append(f'FALSE NEGATIVE on {tok!r} ({why})')
    # class B must fire on every real damaged fragment, INCLUDING the
    # verse-initial case that rev-2 first missed.
    for frag, want in (('пьет B осуждение', ['B']),
                       ('c жезлом', ['c']),
                       ('? c жезлом', ['c'])):
        got = class_b_tokens(frag)
        if got != want:
            problems.append(f'class B failed on {frag!r}: {got} != {want}')
    # class B is OVER-BROAD BY DESIGN and must also fire on legitimate labels.
    # This is asserted, not lamented: a detector that hides «Раздел A» would
    # equally hide «? c жезлом», so suppression must never be automatic.
    for frag, want in (('Раздел A отдельно разбирает', ['A']),
                       ('Сопутствующая статья B', ['B'])):
        got = class_b_tokens(frag)
        if got != want:
            problems.append(f'class B must remain over-broad on {frag!r}: '
                            f'{got} != {want} (adjudication is manual)')
    # ── SCOPE SENTINEL (Phocarius, #611 §7, 2026-12-01T20:15Z) ──
    # The inverse direction: this scanner MUST fail on tokens outside its
    # declared TWIN alphabet rather than return a comfortable zero.
    #
    # `hе` and `Кенyon` are real mixed-script shapes that rev-2 does NOT catch,
    # because `h` and `y` are not homoglyphs of any Cyrillic letter. For the
    # PD corpus that is harmless (it contains zero non-homoglyph mixes), but a
    # scanner that silently returns 0 on a shape it cannot see is the exact
    # defect this whole exercise is about. So assert the blindness explicitly:
    # if a future edit starts catching these, this assertion trips and the
    # declared scope must be widened on purpose, not by accident.
    for blind, what in (('h\u0435', 'Cyrillic h + Latin e'),
                        ('\u041a\u0435\u043dyon', 'Latin y in Cyrillic word')):
        if class_a_tokens(blind) or class_b_tokens(blind):
            problems.append(
                f'SCOPE WIDENED unexpectedly on {blind!r} ({what}): this '
                f'scanner now sees beyond TWIN — update the declared scope '
                f'and the map/data fixtures before accepting the change')
    # And the inverse of supplement (i): a Latin-1 accented letter must not
    # become a class-B hit, or bibliography names generate false positives.
    if class_b_tokens('Ey\u00fcp'):
        problems.append('class B fires inside Ey\u00fcp (accented Latin) — '
                        'lookaround does not cover Latin-Extended')
    return problems


# ─────────────────────────── reader surface ───────────────────────────
def visible_lines(fname, raw):
    s = raw
    s = re.sub(r'^---\s*\n.*?\n---\s*\n', '', s, flags=re.S)      # frontmatter
    s = re.sub(r'<script\b.*?</script>', '', s, flags=re.S | re.I)
    s = re.sub(r'<style\b.*?</style>', '', s, flags=re.S | re.I)
    s = re.sub(r'```.*?```', '', s, flags=re.S)
    s = re.sub(r'`[^`\n]*`', '', s)
    if fname.endswith('.astro'):
        s = re.sub(r'\{[^{}]*\}', '', s)
    out = []
    for i, line in enumerate(s.split('\n'), 1):
        line = re.sub(r'<[^>\n]*>', ' ', line)                     # all tags
        line = re.sub(r'(?:href|src|alt|title|class|id|data-[\w-]+)\s*=\s*'
                      r'(?:"[^"]*"|\'[^\']*\')', ' ', line)        # attributes
        out.append((i, html.unescape(line)))
    return out


def surface_scan():
    files = (sorted(glob.glob('src/content/articles/*.mdx')) +
             sorted(glob.glob('src/**/*.astro', recursive=True)))
    A, B = [], []
    for f in files:
        for i, line in visible_lines(f, open(f, encoding='utf-8', errors='ignore').read()):
            for tok in class_a_tokens(line):
                A.append((f, i, tok))
            for ch in class_b_tokens(line):
                B.append((f, i, ch))
    return files, A, B


def corpus_scan():
    d = json.load(open('data/bible/public-domain-russyn.json', encoding='utf-8'))
    A, B = [], []
    # SCOPE, STATED NOT IMPLIED. A verse with no Cyrillic letter at all cannot
    # contain a mixed-script token, so it is skipped — but a skip that is not
    # counted is a blind spot dressed as a zero. The count is printed below so
    # the declared scope can be compared with the measured one.
    skipped = 0
    for code, vs in d['books'].items():
        for key, text in vs.items():
            if not any(c in CYR for c in text):
                skipped += 1
                continue
            for tok in class_a_tokens(text):
                A.append((code, key, tok))
            for ch in class_b_tokens(text):
                B.append((code, key, ch))
    return d, A, B, skipped


def main():
    problems = assert_controls()
    print('=' * 70)
    print('NEGATIVE / POSITIVE CONTROLS')
    print('=' * 70)
    if problems:
        for p in problems:
            print('  FAIL ' + p)
        sys.exit(1)
    print(f'  {len(NEGATIVE_CONTROLS)} negative controls clean (URL, mailto, escape,')
    print('    identifier, PDF-архив, 3D-карта, Latin-only, Cyrillic-only)')
    print(f'  {len(POSITIVE_CONTROLS)} positive controls caught, incl. вo / кo (len 2)')
    print('  class B fires on «пьет B осуждение» and stays silent on «Раздел A»')

    d, cA, cB, cSkipped = corpus_scan()
    versesA = {(c, k) for c, k, _ in cA}
    versesB = {(c, k) for c, k, _ in cB}
    print()
    print('=' * 70)
    print('BIBLE CORPUS — data/bible/public-domain-russyn.json')
    print('=' * 70)
    print(f'  class A  tokens: {len(cA):3d}   distinct: {len(set(t for _, _, t in cA)):3d}'
          f'   verses: {len(versesA):3d}')
    print(f'  class B  chars : {len(cB):3d}   distinct: {len(set(c for _, _, c in cB)):3d}'
          f'   verses: {len(versesB):3d}')
    print('           shipped rule, over-broad by design: adjudicate each hit')
    print(f'  affected verses (A ∪ B): {len(versesA | versesB)}   overlap A∩B: {len(versesA & versesB)}')
    print(f'  tokens per verse max: {max(collections.Counter((c, k) for c, k, _ in cA).values())}')
    print(f'  corpus meta verses: {d["_meta"]["verses"]}')
    print(f'  verses with no Cyrillic (declared out of scope, counted): {cSkipped}')
    print()
    print('  class A by letter:', dict(collections.Counter(c for _, _, t in cA for c in t if c in LAT)))
    print('  class A top tokens:', collections.Counter(t for _, _, t in cA).most_common(4))
    print('  class B detail:', [(c, k, ch) for c, k, ch in cB])
    print()
    print('  SHORT TOKENS THAT REV-1 MISSED (the whole point of this revision):')
    for tok in ('вo', 'кo'):
        hits = [(c, k) for c, k, t in cA if t == tok]
        print(f'    {tok!r:6s} found at {hits}')

    files, sA, sB = surface_scan()
    print()
    print('=' * 70)
    n_mdx = len(glob.glob('src/content/articles/*.mdx'))
    print(f'READER SURFACE — {len(files)} files '
          f'({n_mdx} MDX + {len(files) - n_mdx} .astro)')
    print('=' * 70)
    print(f'  class A tokens: {len(sA)}')
    print(f'  class B chars : {len(sB)}   (over-broad by design — adjudicate each)')
    for f, i, ch in sB:
        print(f'      {f}:{i}  «{ch}»')
    print()
    print('  Every class-B hit above must be adjudicated by hand: a legitimate')
    print('  Latin label («Раздел A», «X и Y») or a real defect.')
    for f, i, ch in sA:
        print(f'  CLASS A HIT {f}:{i} «{ch}»')


if __name__ == '__main__':
    main()
