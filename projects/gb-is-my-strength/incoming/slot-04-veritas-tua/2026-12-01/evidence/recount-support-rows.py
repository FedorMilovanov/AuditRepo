#!/usr/bin/env python3
"""Re-run the SUPPORTING inventory rows of REPORT.md's section N.

§AG found that a printed number nobody can re-run is a quotation. §AI asks the
same question of every remaining supporting line: which of these did I write
once and never execute again?

Run from the Product root:

    python3 recount-support-rows.py            # all rows
    python3 recount-support-rows.py dataref    # one row
    python3 recount-support-rows.py --self-test

Exit 0 = every row that is presented as a measurement re-measured to the
published value. Exit 1 = at least one did not. Nothing here writes to Product.

§AF applies to this file too: it has a verdict and a status code, so it can
disagree with the report instead of merely printing a difference.
"""
import glob
import json
import os
import re
import sys

PRODUCT = '.'  # run from the Product root; every path below is relative to it.

BOOK = (r'(?:\d\s)?(?:Быт|Исх|Лев|Числ|Втор|Нав|Суд|Руфь|1 Цар|2 Цар|3 Цар|4 Цар|'
        r'1 Пар|2 Пар|Езд|Неем|Есф|Иов|Пс|Притч|Прит|Еккл|Песн|Ис|Иер|Плач|Иез|Дан|'
        r'Ос|Иоил|Ам|Авд|Ион|Мих|Наум|Авв|Соф|Агг|Зах|Мал|Мф|Мк|Лк|Ин|Деян|Иак|'
        r'1 Пет|2 Пет|1 Ин|2 Ин|3 Ин|Иуд|Рим|1 Кор|2 Кор|Гал|Еф|Флп|Кол|1 Фес|2 Фес|'
        r'1 Тим|2 Тим|Тит|Флм|Евр|Откр|Отк)\.?\s*\d+:\d+')
BOOK_RE = re.compile(BOOK)

SPAN_RE = re.compile(r'<span class="reader-atomic-citation">(.*?)</span>', re.S)
TAG_RE = re.compile(r'<[^>]+>')

results = []


def record(row, claim, measured, note=''):
    ok = (claim == measured)
    results.append((row, claim, measured, ok, note))
    return ok


def ownership():
    with open('migration/page-ownership.json', encoding='utf-8') as fh:
        return json.load(fh)['routes']


def component_closure(entry, depth=0, seen=None):
    """Every .astro component the route entry actually renders, transitively.

    This is the fix for the §Z defect in its original form: measuring the MDX
    beside a route, when the route renders a hand-written *Body.astro that
    duplicates it. The file the reader receives is the component, not the MDX.
    """
    if seen is None:
        seen = set()
    if entry in seen or depth > 8 or not os.path.exists(entry):
        return seen
    seen.add(entry)
    text = open(entry, encoding='utf-8').read()
    base = os.path.dirname(entry)
    for rel in re.findall(r"from\s+'(\./[^']+\.astro)'", text):
        component_closure(os.path.normpath(os.path.join(base, rel)), depth + 1, seen)
    for rel in re.findall(r"from\s+'@/([^']+\.astro)'", text):
        component_closure(os.path.join('src', rel), depth + 1, seen)
    return seen


def row_standalone_conjunctions():
    """REPORT rows 819-820: 7 orphan conjunctions «И:»/«Но:»/«А:» as whole paragraphs."""
    pat = re.compile(r'^(И|Но|А):$')
    hits = []
    for path in sorted(glob.glob('src/content/articles/*.mdx')):
        for i, line in enumerate(open(path, encoding='utf-8').read().split('\n'), 1):
            if pat.match(line.strip()):
                hits.append((os.path.basename(path), i, line.strip()))
    record('standalone-conjunction-lines', 7, len(hits))
    record('standalone-conjunction-lines:distinct-files', 3,
           len({h[0] for h in hits}))
    return hits


def row_lowercase_bold():
    """REPORT row 821: 14 bold paragraphs opening lowercase (adjudicated NON-defect)."""
    pat = re.compile(r'^\*\*([а-яё])')
    hits = []
    for path in sorted(glob.glob('src/content/articles/*.mdx')):
        lines = open(path, encoding='utf-8').read().split('\n')
        for i, line in enumerate(lines, 1):
            if pat.match(line.strip()):
                j = i - 2
                while j >= 0 and not lines[j].strip():
                    j -= 1
                prev = lines[j].strip() if j >= 0 else ''
                hits.append((os.path.basename(path), i, prev))
    record('lowercase-bold-paragraphs', 14, len(hits))
    # §D-6's adjudication rests on a claim about ALL of them. It was asserted;
    # here it is executed. 14/14 must still follow a colon line.
    record('lowercase-bold:preceded-by-colon', len(hits),
           sum(1 for h in hits if h[2].endswith(':')))
    # And the single exception §D-6 names: the «input line» is itself the orphan «И:».
    record('lowercase-bold:input-is-orphan-conjunction', 1,
           sum(1 for h in hits if h[2] in ('И:', 'Но:', 'А:')))
    return hits


def row_atomic_citation():
    """REPORT row 822 and §D-2: 48 spans whose own parentheses are unbalanced.

    Measured TWICE, because the .txt row and §D-2 disagree about what happens:
      left  edge: '(' present inside the span
      right edge: ')' absent from the span
    The defect §D-2 describes («loses the closing bracket») is a RIGHT-edge
    claim, so it has to be measured separately from the count.
    """
    spans = []
    for path in sorted(glob.glob('src/**/*.astro', recursive=True)
                       + glob.glob('src/**/*.mdx', recursive=True)):
        text = open(path, encoding='utf-8').read()
        for m in SPAN_RE.finditer(text):
            inner = TAG_RE.sub('', m.group(1))
            if inner.count('(') != inner.count(')'):
                line_no = text[:m.start()].count('\n') + 1
                line_end = text.find('\n', m.end())
                rest = text[m.end(): line_end if line_end != -1 else len(text)]
                spans.append({
                    'file': path, 'line': line_no, 'inner': inner,
                    'closes_on_line': ')' in rest,
                    'closes_within_12': ')' in rest[:12],
                })
    record('atomic-citation:unbalanced-spans', 48, len(spans))
    # The decomposition the .txt gives: 44 in the pilot component, 4 in MDX.
    record('atomic-citation:in-astro', 44,
           sum(1 for s in spans if s['file'].endswith('.astro')))
    record('atomic-citation:in-mdx', 4,
           sum(1 for s in spans if s['file'].endswith('.mdx')))
    # §D-2 asserts the reader sees «(Мк. 7:20–23» with no pair. If the line
    # still closes it, that sentence is false. 0 = every line still has its »)«.
    orphans = [s for s in spans if not s['closes_on_line']]
    record('atomic-citation:paren-missing-from-line', 0, len(orphans),
           'REPORT §D-2 says these lose the bracket; measured')
    return spans


def row_index_context():
    """REPORT row 825 and §D-4: four definitions of the scaffolding phrase."""
    with open('data/scripture-search-index.json', encoding='utf-8') as fh:
        idx = json.load(fh)
    occ = [o for r in idx['references'] for o in r['occurrences']]
    def count(sub):
        rows = [o for o in occ if sub in o.get('context', '')]
        return len(rows), len({o['url'] for o in rows})
    # The .txt prints A=30/8, B=29/7, C=31/9, D=36/10. Re-derive them.
    #
    # A is the load-bearing one (§D-4 quotes 30/8 as «the defect»). Its label in
    # the .txt is the SHORT string «…без сверки локатора». That short string
    # measures 32/9. The printed 30/8 is produced by the LONGER string
    # «тезис; прямые цитаты не приводятся без сверки локатора» — a different
    # needle. So the row is right about the count and wrong about which string
    # it counted, which is the §Z defect in the evidence file itself.
    record("index-context:A short «без сверки локатора» (as labelled) 30/8",
           (30, 8), count('без сверки локатора'))
    record("index-context:A long «тезис; прямые…локатора» 30/8",
           (30, 8), count('тезис; прямые цитаты не приводятся без сверки локатора'))
    record('index-context:D «Первоисточник» 36/10', (36, 10), count('Первоисточник'))
    return occ


def row_dataref_coverage():
    """REPORT row 823: 127 quoted verses / 0 data-ref in six articles."""
    own = ownership()
    claims = [('#3  Сердце', 'serdce-i-duh', 62),
              ('#8  Гилл III', 'dzhon-gill-chast-3-nasledie', 17),
              ('#13 Как меняется', 'kak-menyaetsya-serdce', 12),
              ('#38 Сердце и тело', 'serdce-i-telo', 11),
              ('#43 Скрытые идолы', 'skrytye-idoly-serdca', 10),
              ('#48 Страх Божий', 'strah-bozhij-rabskij-ili-synovnij', 15)]
    total = 0
    data_ref = 0
    rows = []
    for label, slug, claim in claims:
        src = own.get('/articles/%s/' % slug, {}).get('source')
        files = component_closure(src) if src else set()
        refs = 0
        dr = 0
        for path in files:
            text = open(path, encoding='utf-8').read()
            refs += len(BOOK_RE.findall(text))
            dr += len(re.findall(r'data-ref="', text))
        total += refs
        data_ref += dr
        rows.append((label, claim, refs))
    # The .txt's own column, case by case. It is reproducible per row or it is
    # a quotation; §AG's rule does not care which row is convenient.
    for label, claim, refs in rows:
        record('dataref:%s' % label.strip(), claim, refs)
    record('dataref:six-article-quote-total', 127, total)
    record('dataref:six-article-data-ref', 0, data_ref)
    return rows


def row_dataref_other_states():
    """REPORT row 823, the other two states: 19 triggers / 7 files, and 154."""
    slot = ['vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti',
            'podrostok-za-kadrom-dvoynaya-zhizn',
            'vzroslyy-rebenok-doma-dengi-pomoshch-posledstviya',
            'vzroslyy-rebenok-ushel-kontakt-pokayanie-vozvrashchenie',
            'sovershennoletie-roditelskaya-vlast-chto-menyaetsya',
            'podrostok-za-kadrom-roditelyam-posle-razoblacheniya',
            'podrostok-za-kadrom-chto-delat-tserkvi']
    total = 0
    for slug in slot:
        text = open('src/content/articles/%s.mdx' % slug, encoding='utf-8').read()
        total += len(re.findall(r'data-ref="', text))
    record('dataref:seven-slot-files', 19, total)

    her = 'src/components/article-pilots/hermenevtika/HermenevtikaBody.astro'
    values = re.findall(r'data-ref="([^"]+)"', open(her, encoding='utf-8').read())
    # The .txt calls 154 «literal data-ref». The file has 208 attributes and
    # 154 DISTINCT locators. Those are one number apart only by coincidence.
    record('dataref:hermenevtika-literal-attributes', 154, len(values))
    record('dataref:hermenevtika-distinct-locators', 154, len(set(values)))
    return values


def row_quote_sources():
    """REPORT row 818: is the shipped quote audit re-runnable away from Product?"""
    here = os.path.dirname(os.path.abspath(__file__))
    # synodal.py loads its corpus by RELATIVE path at import time. The report
    # row says «run from the Product root», which is true — and is also a
    # restriction this file can state and cannot remove, because the corpus is
    # not in the package. Recorded, not fixed: fixing it would mean shipping data.
    # §AD one level out: a missing sibling must REFUSE, not traceback. A
    # traceback exits non-zero for an accident; a refusal exits non-zero for a
    # reason, and only the second is a verdict.
    siblings = [f for f in ('checkquotes.py', 'synodal.py', 'verify-all.sh')
                if not os.path.exists(os.path.join(here, f))]
    record('package:siblings-present', [], siblings)
    if siblings:
        return ''
    src = open(os.path.join(here, 'checkquotes.py'), encoding='utf-8').read()
    # Strip comments before asking what the CODE does: the file legitimately
    # MENTIONS /tmp/gbs-audit in the comment that explains why it was removed.
    # A substring test over raw source answers «does this word appear», which is
    # not the question — the §Z defect in its smallest possible form, and I
    # wrote it here first and caught it by reading my own output.
    code = [ln.split('#', 1)[0] for ln in src.split('\n')]
    code = '\n'.join(code)
    record('checkquotes:imports-sibling (code, not comments)',
           'from synodal import' in code, True)
    record('checkquotes:scratch-path-in-code (must be False)',
           '/tmp/gbs-audit' in code, False)
    # «Refuses empty input» is a behaviour, and the source has two refusal
    # paths (no args, zero quotations). Counting the token is a weak proxy;
    # it is measured as a proxy and labelled as one.
    record('checkquotes:refusal-paths (token count, proxy)', 3, src.count('REFUSED'))
    return src


def row_verify_all():
    """The package must run this without Product, and say so when it cannot."""
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, 'verify-all.sh')
    text = open(path, encoding='utf-8').read()
    record('verify-all:declares-skip', 1 if 'SKIP' in text else 0, 1)
    record('verify-all:fails-run-nonzero', 1 if 'exit 1' in text else 0, 1)
    return text


def check_baseline():
    """Does the tree still agree with the recorded verdict of every row?

    This is the §AC shape one level down: the baseline file is the document of
    which claims do not reproduce, and it is generated. It is deliberately NOT
    a test that «9 rows fail» — that would enshrine a defect. It is a test that
    the tree has not MOVED without someone saying so. Both directions fail:
    a row that starts reproducing and a row that stops.
    """
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, 'recount-support-baseline.txt')
    if not os.path.exists(path):
        print('REFUSED: no baseline. Generate it: python3 %s --baseline' % __file__)
        return 2
    recorded = {}
    for line in open(path, encoding='utf-8'):
        line = line.rstrip('\n')
        if not line or line.startswith('#'):
            continue
        parts = line.split('\t')
        if len(parts) == 3:
            recorded[parts[1]] = (parts[0], parts[2])
    for name in ROWS:
        ROWS[name]()
    moved = []
    for row, claim, measured, ok, _ in results:
        want = recorded.get(row)
        got = ('PASS' if ok else 'FAIL', str(measured))
        if want is None:
            moved.append((row, '(not in baseline)', got))
        elif want != got:
            moved.append((row, '%s/%s' % want, '%s/%s' % got))
    for row in recorded:
        if row not in {r[0] for r in results}:
            moved.append((row, 'present in baseline', 'not measured'))
    print('%d rows measured against a %d-row baseline' % (len(results), len(recorded)))
    if moved:
        print('VERDICT: FAIL — the tree moved without the baseline being updated:')
        for row, want, got in moved:
            print('  %-50s was %-14s now %s' % (row, want, got))
        print('  If the change is intended: python3 %s --baseline' % __file__)
        print('  and say in the report why the published number moved.')
        return 1
    print('VERDICT: PASS — every row still resolves exactly as recorded')
    return 0


ROWS = {
    'standalone': row_standalone_conjunctions,
    'lowercase': row_lowercase_bold,
    'atomic': row_atomic_citation,
    'index': row_index_context,
    'dataref': row_dataref_coverage,
    'dataref2': row_dataref_other_states,
    'quotes': row_quote_sources,
    'verify': row_verify_all,
}


def main(argv):
    if len(argv) < 2 or argv[1] != '--self-test':
        if not os.path.isdir('migration') or not os.path.isdir('src'):
            print('REFUSED: run from the Product root (no migration/ or src/ here).')
            print('  Nothing was measured, so nothing is reported as clean.')
            return 2
    if '--check-baseline' in argv:
        return check_baseline()
    chosen = argv[1:] if len(argv) > 1 and not argv[1].startswith('-') else list(ROWS)
    if '--self-test' in argv:
        chosen = list(ROWS)
    for name in chosen:
        fn = ROWS.get(name)
        if fn is None:
            print('UNKNOWN ROW %r; known: %s' % (name, ', '.join(ROWS)))
            return 2
        fn()

    failed = [r for r in results if not r[3]]
    if '--baseline' in argv:
        # §AC: the document of what does not reproduce is GENERATED, not typed.
        # A hand-written list drifts the moment a number changes.
        here = os.path.dirname(os.path.abspath(__file__))
        path = os.path.join(here, 'recount-support-baseline.txt')
        lines = ['# Generated by: python3 recount-support-rows.py --baseline',
                 '# One line per row that does NOT reproduce the printed value.',
                 '# Regenerate deliberately: a change here is a change in a published claim.',
                 '#']
        for row, claim, measured, ok, _ in results:
            lines.append('%s\t%s\t%s' % ('PASS' if ok else 'FAIL', row, measured))
        open(path, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
        print('baseline written: %d rows (%d FAIL)' % (len(results), len(failed)))
        return 0
    print('%-52s %8s %8s  %s' % ('ROW', 'PRINTED', 'MEASURED', 'VERDICT'))
    print('-' * 92)
    for row, claim, measured, ok, note in results:
        print('%-52s %8s %8s  %s%s' % (row, claim, measured,
                                       'PASS' if ok else 'FAIL',
                                       ('  <- ' + note) if note and not ok else ''))
    print()
    print('TOTAL %d rows: %d re-measured to the printed value, %d did not'
          % (len(results), len(results) - len(failed), len(failed)))
    if failed:
        print('VERDICT: FAIL — the following rows are quotations, not measurements:')
        for row, claim, measured, ok, note in failed:
            print('  %-50s printed %s, measured %s' % (row, claim, measured))
        return 1
    print('VERDICT: PASS — every printed supporting number re-measured')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
