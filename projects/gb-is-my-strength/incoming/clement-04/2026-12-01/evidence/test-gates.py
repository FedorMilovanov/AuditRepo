#!/usr/bin/env python3
"""Prove that every gate in verify-evidence.py actually fires.

Why this exists
---------------
A gate that never fails is worse than no gate: it looks like protection and
removes the reviewer's vigilance. That happened here — the package-size check
shipped with a regex written with doubled backslashes and could not match
anything, while self-check kept printing PASS.

So each gate gets a mutation: a temporary copy of the package is broken in the
one way that gate is supposed to catch, `verify-evidence.py` is run inside the
copy, and the run must fail. If a mutation passes, the gate is decorative.

    python3 evidence/test-gates.py            # run all cases
    python3 evidence/test-gates.py --json F   # also write a report

Exit code is 0 only when every mutation is caught.
"""

from __future__ import annotations

import argparse
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
INTAKE = HERE.parent            # .../clement-04/2026-12-01
PROJECT = INTAKE.parents[2]     # .../gb-is-my-strength


def snapshot(root: pathlib.Path) -> None:
    """Copy package + MASTER into a sandbox that keeps the same depth."""
    dest = root / 'projects' / 'gb-is-my-strength' / 'incoming' / INTAKE.parent.name / INTAKE.name
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(INTAKE, dest, ignore=shutil.ignore_patterns('__pycache__'))
    master_src = PROJECT / 'verified' / 'MASTER_BUG_MATRIX.md'
    master_dst = root / 'projects' / 'gb-is-my-strength' / 'verified' / 'MASTER_BUG_MATRIX.md'
    master_dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(master_src, master_dst)
    return dest


def run(dest: pathlib.Path) -> tuple[int, str]:
    proc = subprocess.run([sys.executable, 'evidence/verify-evidence.py'],
                          cwd=dest, capture_output=True, text=True)
    return proc.returncode, proc.stdout + proc.stderr


def edit(path: pathlib.Path, old: str, new: str) -> None:
    text = path.read_text(encoding='utf-8')
    assert old in text, f'mutation anchor not found in {path.name}: {old[:60]!r}'
    path.write_text(text.replace(old, new, 1), encoding='utf-8')


# Each case: name -> (mutate(dest), expected substring in the failure output)
def mut_handoff_drift(dest):
    import re
    path = dest / 'HANDOFF.md'
    text = path.read_text(encoding='utf-8')
    m = re.search(r'blobs (\d+) changed (\d+)', text)
    assert m, 'drift line not found in HANDOFF'
    broken = f'blobs {int(m.group(1)) - 32} changed {int(m.group(2)) + 47}'
    path.write_text(text[:m.start()] + broken + text[m.end():], encoding='utf-8')


def mut_handoff_package_size(dest):
    text = (dest / 'HANDOFF.md').read_text(encoding='utf-8')
    import re
    m = re.search(r'\| файлов в пакете \| \*\*(\d+)\*\*', text)
    assert m, 'package-size line not found'
    edit(dest / 'HANDOFF.md', m.group(0), m.group(0).replace(m.group(1), str(int(m.group(1)) + 3)))


def mut_softness(dest):
    path = dest / 'evidence' / 'gate-softness.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['reverified_2026_12_02']['main']['strict_ok'] = 7
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


def mut_orphan(dest):
    (dest / 'evidence' / 'orphan-probe.txt').write_text('x', encoding='utf-8')


def mut_row_locator(dest):
    path = dest / 'evidence' / 'row-locator-verification.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['rows'] = []
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
    edit(dest / 'evidence' / 'admission-table.json',
         '"locator": "`GillPart4ArticleBody.astro` vs `GillPart4HeaderHero.astro`"',
         '"locator": "`GillPart4ArticleBody.astro` vs `UnverifiedHeader.astro`"')


def mut_row_line(dest):
    path = dest / 'evidence' / 'row-line-verification.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['rows'] = [r for r in data['rows'] if r['id'] != 'C4-19']
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


def mut_report_locator(dest):
    edit(dest / 'REPORT.md', '`BaptistyRossiiSpravochnikBody.astro:47,48,49`',
         '`BaptistyRossiiSpravochnikBody.astro:8,48,49`')


def mut_closure(dest):
    path = dest / 'evidence' / 'admission-table.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['rows'][0]['closure'] = data['rows'][0]['closure'] + ' (изменено)'
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


def mut_section_order(dest):
    path = dest / 'REPORT.md'
    text = path.read_text(encoding='utf-8')
    first = '## 1. Вывод слота и группы (проверяемо)'
    second = '## 2. Волна 0 — что я принял как норму (и что из этого следует)'
    assert first in text and second in text
    text = text.replace(first, '@@TMP@@', 1).replace(second, first, 1).replace('@@TMP@@', second, 1)
    path.write_text(text, encoding='utf-8')


def mut_census(dest):
    edit(dest / 'evidence' / 'lang-of-parts-census.json', '"total_runs": 213', '"total_runs": 212')



def mut_handoff_missing(dest):
    (dest / 'HANDOFF.md').rename(dest / 'HANDOFF.md.bak')


def mut_matrix_citation(dest):
    path = dest / 'evidence' / 'admission-table.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    for row in data['rows']:
        if row['id'] == 'C4-01':
            row['bucket'] = '**существующая строка** `GBS-NO-SUCH-ROW-9999` (расширение)'
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


def mut_jsonl_orphan_record(dest):
    path = dest / 'evidence' / 'scripture-and-copy-findings.jsonl'
    lines = path.read_text(encoding='utf-8').splitlines()
    rec = json.loads(lines[0])
    rec['id'] = 'C4-99z'
    lines.append(json.dumps(rec, ensure_ascii=False))
    path.write_text('\n'.join(lines) + '\n', encoding='utf-8')


def mut_locator_failure(dest):
    path = dest / 'evidence' / 'locator-recheck.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['failures'] = [{'id': 'C4-03a', 'why': 'probe'}]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


def mut_article_like_split(dest):
    edit(dest / 'REPORT.md', '`article` **6** + `series-article` **75**',
         '`article` **6** + `series-article` **76**')



def mut_lang_row_pair(dest):
    edit(dest / 'REPORT.md', '112/112, 26/29', '112/112, 26/32')



def mut_corrections_missing(dest):
    (dest / 'CORRECTIONS.md').unlink()


def mut_corrections_future_revision(dest):
    import re as _re
    report = (dest / 'REPORT.md').read_text(encoding='utf-8')
    m = _re.search(r'\| ревизия \| \*\*(\d+)\*\*', report)
    future = (int(m.group(1)) if m else 0) + 1
    path = dest / 'CORRECTIONS.md'
    lines = path.read_text(encoding='utf-8').splitlines(True)
    for i, line in enumerate(lines):
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if len(cells) >= 3 and cells[2].isdigit():
            parts = line.split('|')
            parts[3] = f' {future} '
            lines[i] = '|'.join(parts)
            break
    path.write_text(''.join(lines), encoding='utf-8')



def mut_locator_abbreviated(dest):
    path = dest / 'evidence' / 'admission-table.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    for row in data['rows']:
        if row['id'] == 'C4-21':
            row['locator'] = '`vzroslaya-doch\u2026mdx:1201`'
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_master_missing(dest):
    (dest.parents[2] / 'verified' / 'MASTER_BUG_MATRIX.md').unlink()


def mut_proposal_missing(dest):
    (dest / 'proposals' / 'master-row-text.md').unlink()



def mut_marker_total(dest):
    path = dest / 'evidence' / 'patch-applies.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['rechecked_2026_12_02']['markers']['всего до'] = 99
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_sweep_stale(dest):
    path = dest / 'evidence' / 'product-locator-sweep.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['rows_ok'] = data['rows'] - 1
    data['missing'] = [{'row': 'C4-07', 'file': 'reading-time-census.json'}]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_census16_short(dest):
    path = dest / 'evidence' / 'lang-of-parts-census-16.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['routes'] = data['routes'][:-1]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


def mut_coverage_blind(dest):
    path = dest / 'evidence' / 'route-coverage.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['blind_spots'] = {evidence_row: ['файлы маршрута']
                           for evidence_row in [data['rows'][0]['route']]}
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_fingerprint_changed(dest):
    path = dest / 'evidence' / 'line-fingerprints.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    # Мутация добавляет изменившееся место, о котором отчёт молчит. Правится тот носитель,
    # который гейт действительно читает: вынесенная запись о дрейфе, а не сравнение с
    # прошлым запуском (его легко обнулить, и мутация станет декоративной).
    carried = data.get('changed_vs_previous_ref') or []
    data['changed_vs_previous_ref'] = carried + [{'id': 'C4-01', 'file': 'x.astro', 'line': 47}]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_marker_gone(dest):
    path = dest / 'evidence' / 'claim-markers.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['rows'][0]['markers'][0]['count'] = 0
    data['all_found'] = False
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


def mut_marker_gap(dest):
    path = dest / 'evidence' / 'claim-markers.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['rows'] = data['rows'][1:]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_branch_position(dest):
    path = dest / 'evidence' / 'branch-position.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['behind'] = 0
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_author_count(dest):
    path = dest / 'evidence' / 'author-meta-census.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['files_without_role'] = 8
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_widening_narrow(dest):
    path = dest / 'evidence' / 'marker-widening.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['patterns'] = data['patterns'][:3]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_file_fingerprint_quiet(dest):
    """Дрейф задел цитируемый файл, а отпечатки об этом молчат.

    Сценарий задаётся на обеих сторонах: чекпойнт утверждает, что свидетель изменён, а
    отпечатки пусты. Обнулять только отпечатки недостаточно — если чекпойнт тоже говорит
    «0», стороны согласны, и гейту нечего ловить (мутация становится декоративной).
    """
    cp_path = dest / 'evidence' / 'product-main-drift.json'
    cp_data = json.loads(cp_path.read_text(encoding='utf-8'))
    cps = [v for k, v in cp_data.items()
           if k.startswith('checkpoint_') and isinstance(v, dict)]
    latest = max(cps, key=lambda c: c.get('sequence', 0))
    latest['witness_files_changed'] = 1
    latest['witness_changed_paths'] = ['src/pages/biografii/index.astro']
    cp_path.write_text(json.dumps(cp_data, ensure_ascii=False, indent=1), encoding='utf-8')

    path = dest / 'evidence' / 'file-fingerprints.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['changed_since_previous'] = []
    data['changed_vs_previous_ref'] = []
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_witness_denominator(dest):
    path = dest / 'evidence' / 'product-main-drift.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['checkpoint_2026_12_02']['witness_files'] = 26
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_dead_sources(dest):
    path = dest / 'evidence' / 'dead-sources.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['dead_mdx_count'] = 2
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_census_dead_file(dest):
    path = dest / 'evidence' / 'author-meta-census.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['dead_layouts'] = []
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_proposal_ellipsis(dest):
    path = dest / 'proposals' / 'master-row-text.md'
    text = path.read_text(encoding='utf-8')
    path.write_text(text.replace('`SerdceTeloBody.astro:29`', '`SerdceTelo…astro:29`', 1),
                    encoding='utf-8')


def mut_proposal_target(dest):
    path = dest / 'proposals' / 'master-row-text.md'
    text = path.read_text(encoding='utf-8')
    path.write_text(text.replace('| C4-09 | `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` |',
                                 '| C4-09 | та же строка |', 1), encoding='utf-8')



def mut_rt_spread(dest):
    path = dest / 'evidence' / 'reading-time-derivation.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['measured']['spread'] = 1.0
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_claim_basis_gap(dest):
    path = dest / 'evidence' / 'claim-basis.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['rows'] = data['rows'][1:]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_promise_uncovered(dest):
    path = dest / 'evidence' / 'own-promise-ledger.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['promises'] = [p_ for p_ in data['promises'] if 'C4-07' not in p_['rows']]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_lang_split_total(dest):
    path = dest / 'evidence' / 'lang-script-split.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['totals']['untagged'] = data['totals']['untagged_greek']
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_reproduce_no_guard(dest):
    path = dest / 'evidence' / 'reproduce.py'
    text = path.read_text(encoding='utf-8')
    text = text.replace('if check_clone_is_complete(root, ref):', 'if False:', 1)
    path.write_text(text, encoding='utf-8')



def mut_lang_fix_lost(dest):
    path = dest / 'evidence' / 'lang-fix-cost.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['totals']['runs_outside_any_element'] = 0
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_lang_advice_off_convention(dest):
    path = dest / 'evidence' / 'admission-table.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    for row in data['rows']:
        if row['id'] == 'C4-08':
            row['closure'] = 'каждый греческий фрагмент несёт lang="grc"'
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_url_cost_totals(dest):
    path = dest / 'evidence' / 'url-layer-cost.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['totals']['occurrences'] = 1
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_patch_overreach(dest):
    path = dest / 'evidence' / 'reader-notes-patch.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['lines_changed'] = 7
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_spotcheck_reachable(dest):
    path = dest / 'evidence' / 'dead-source-spotcheck.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['failed'] = data.pop('failures')
    data['failures'] = ['src/components/home/HomeAboutSection.astro']
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_line_drift_wiped(dest):
    path = dest / 'evidence' / 'line-fingerprints.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['previous_ref_of_drift'] = data['product_main']
    data['changed_vs_previous_ref'] = []
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')



def mut_gates_index_stale(dest):
    path = dest / 'evidence' / 'gates-index.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    data['gates'] = 3
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


CASES = [
    ('HANDOFF цитирует устаревший дрейф', mut_handoff_drift, 'HANDOFF.md'),
    ('HANDOFF называет неверный размер пакета', mut_handoff_package_size, 'HANDOFF.md'),
    ('§13 расходится с gate-softness.json', mut_softness, '§13'),
    ('в пакете появился файл-сирота', mut_orphan, 'orphan'),
    ('locator строки не разрешается', mut_row_locator, 'locator cites'),
    ('числовая строка locator не перечитана', mut_row_line, 'not re-read'),
    ('§12 разошёлся с admission-table.json по locator', mut_report_locator, '§12'),
    ('closure в §12.1 разошёлся с json', mut_closure, '§12.1'),
    ('разделы отчёта переставлены', mut_section_order, 'order'),
    ('ценз языка в отчёте не совпадает с json', mut_census, 'census'),
    ('вход в пакет отсутствует', mut_handoff_missing, 'HANDOFF.md'),
    ('строка называет несуществующий id MASTER', mut_matrix_citation, 'MASTER'),
    ('запись jsonl не имеет строки допуска', mut_jsonl_orphan_record, 'no matching admission row'),
    ('перелокализация сообщает о провале', mut_locator_failure, 'unresolved witness'),
    ('разбивка §1 расходится с цензом', mut_article_like_split, 'split'),
    ('строка C4-08 не цитирует ценз построчно', mut_lang_row_pair, 'census pair'),
    ('locator сокращён многоточием', mut_locator_abbreviated, 'ellipsis'),
    ('число маркеров в патче расходится с json', mut_marker_total, 'marker total'),
    ('прогон locator показывает пропуск', mut_sweep_stale, 'rows'),
    ('ценз языка потерял маршрут', mut_census16_short, 'routes'),
    ('сводка покрытия показывает слепую зону', mut_coverage_blind, 'routes with no examination'),
    ('отпечаток строки изменился, а отчёт молчит', mut_fingerprint_changed, 'cited lines changed'),
    ('маркер строки исчез из продукта', mut_marker_gone, 'no longer found'),
    ('маркер-файл не покрывает все строки без номеров', mut_marker_gap, 'does not cover'),
    ('положение ветки расходится с отчётом', mut_branch_position, 'ahead / behind disagrees'),
    ('ценз роли автора расходится со строкой C4-13', mut_author_count, 'real number of files without a role'),
    ('широкая сеть на маркеры сузилась', mut_widening_narrow, 'barely wider'),
    ('дрейф задел цитируемый файл, а отпечатки молчат', mut_file_fingerprint_quiet, 'cited files were hit'),
    ('чекпойнт считает свидетелей по другому знаменателю', mut_witness_denominator, 'different'),
    ('мёртвых исходников снова «два»', mut_dead_sources, 'real dead-source counts'),
    ('ценз считает мёртвый файл, не объявив его', mut_census_dead_file, 'no reader sees'),
    ('предложение в MASTER сокращено многоточием', mut_proposal_ellipsis, 'abbreviated'),
    ('предложение ссылается на «ту же строку»', mut_proposal_target, 'not a row in MASTER'),
    ('разброс времени чтения расходится с цензом', mut_rt_spread, 'the census measured'),
    ('классификация оснований потеряла строку', mut_claim_basis_gap, 'does not classify'),
    ('реестр обещаний не покрывает обещанную строку', mut_promise_uncovered, 'the product\'s own promises'),
    ('разбивка языковых прогонов расходится с цензом', mut_lang_split_total, 'the census measured'),
    ('из воспроизведения убрана проверка полноты клона', mut_reproduce_no_guard, 'completeness check'),
    ('цена правки потеряла прогоны вне элементов', mut_lang_fix_lost, 'no home'),
    ('совет по lang расходится с конвенцией проекта', mut_lang_advice_off_convention, 'grc'),
    ('итог цены URL разошёлся со своими же строками', mut_url_cost_totals, 'add up to'),
    ('патч помет правит больше строк, чем обещает', mut_patch_overreach, 'lines changed'),
    ('выборка подтвердила достижимый файл', mut_spotcheck_reachable, 'found reachable'),
    ('запись дрейфа по строкам обнулена', mut_line_drift_wiped, 'cited lines changed'),
    ('указатель гейтов отстал от кода', mut_gates_index_stale, 'the index is stale'),
    ('MASTER отсутствует', mut_master_missing, 'MASTER_BUG_MATRIX.md'),
    ('файл предложения отсутствует', mut_proposal_missing, 'master-row-text.md'),
    ('журнал исправлений отсутствует', mut_corrections_missing, 'CORRECTIONS.md'),
    ('журнал исправлений ссылается на будущую ревизию', mut_corrections_future_revision, 'entry claims revision'),
]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--json', dest='json_out')
    args = ap.parse_args()
    results, failures = [], []
    for name, mutate, expect in CASES:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            dest = snapshot(root)
            try:
                mutate(dest)
            except AssertionError as exc:
                results.append({'case': name, 'result': 'SETUP-FAILED', 'detail': str(exc)})
                failures.append(name)
                continue
            code, out = run(dest)
            caught = code != 0
            results.append({'case': name, 'result': 'CAUGHT' if caught else 'MISSED',
                            'exit': code, 'expected': expect,
                            'mentions_expected': expect in out,
                            'traceback': 'Traceback (most recent call last)' in out})
            print(f'{"CAUGHT " if caught else "MISSED "} {name}')
            if not caught:
                failures.append(name)
                print(out[-600:])
    payload = {'cases': len(CASES),
               'caught': sum(1 for r in results if r['result'] == 'CAUGHT'),
               'results': results}
    if args.json_out:
        pathlib.Path(args.json_out).write_text(
            json.dumps(payload, ensure_ascii=False, indent=1), encoding='utf-8')
    crashed = [r['case'] for r in results if r.get('traceback')]
    print(f'\ncaught {payload["caught"]}/{payload["cases"]}')
    if crashed:
        print('CRASHED INSTEAD OF FAILING:', crashed)
    if crashed:
        return 1
    if failures:
        print('DECORATIVE GATES:', failures)
        return 1
    print('GATE COVERAGE: PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())
