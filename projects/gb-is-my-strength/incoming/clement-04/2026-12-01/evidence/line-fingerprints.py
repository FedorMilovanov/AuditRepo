#!/usr/bin/env python3
"""Отпечатки строк, на которые ссылаются locator'ы приёмки.

Смысл: дрейф продукта сам по себе ничего не говорит аудиту. Важно другое —
**изменились ли те строки, на которые я ссылаюсь**. Скрипт снимает отпечаток
(sha1 обрезанной строки) для каждого файла и номера строки из
`admission-table.json`, а затем сравнивает снимок с предыдущим, если он есть.

    python3 evidence/line-fingerprints.py <клон-продукта> <коммит>
"""
import hashlib
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
NAME = re.compile(r'([A-Za-z0-9_\-.]+\.(?:astro|mdx|ts|tsx|json|css|mjs))(?::([\d,]+))?')


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    if not (root / 'src').is_dir():
        print(f'ОТКАЗ: в {root} нет src — это не дерево продукта; отпечатки не пишутся',
              file=sys.stderr)
        return 2
    index = {}
    for p in root.rglob('*'):
        if p.is_file() and '.git' not in p.parts:
            index.setdefault(p.name, p)

    rows = json.loads((HERE / 'admission-table.json').read_text(encoding='utf-8'))['rows']
    # Строки из jsonl — тоже цитаты: там file + line указывают на конкретное место,
    # и при сдвиге файла номер молча уезжает (так и вышло с NEG-g3-cover-caption).
    jsonl_rows = []
    jl = HERE / 'scripture-and-copy-findings.jsonl'
    if jl.is_file():
        for ln in jl.read_text(encoding='utf-8').splitlines():
            if ln.strip():
                rec = json.loads(ln)
                if rec.get('file') and isinstance(rec.get('line'), int):
                    jsonl_rows.append({'id': f"{rec['id']}#jsonl",
                                       'locator': f"{rec['file']}:{rec['line']}"})
    out, cited = [], 0
    for row in rows + jsonl_rows:
        entries = []
        for name, nums in NAME.findall(row.get('locator', '')):
            path = index.get(name)
            if not path:
                continue
            text = path.read_text(encoding='utf-8', errors='replace').splitlines()
            for n in [int(x) for x in nums.split(',') if x] or []:
                if 1 <= n <= len(text):
                    line = text[n - 1].strip()
                    entries.append({
                        'file': str(path.relative_to(root)),
                        'line': n,
                        'sha1': hashlib.sha1(line.encode('utf-8')).hexdigest()[:12],
                        'text': line[:120],
                    })
                    cited += 1
        out.append({'id': row['id'], 'cited_lines': entries})

    prev = HERE / 'line-fingerprints.json'
    changed = []
    if prev.is_file():
        old = json.loads(prev.read_text(encoding='utf-8'))
        old_map = {(r['id'], e['file'], e['line']): e['sha1']
                   for r in old.get('rows', []) for e in r['cited_lines']}
        for r in out:
            for e in r['cited_lines']:
                k = (r['id'], e['file'], e['line'])
                if k in old_map and old_map[k] != e['sha1']:
                    changed.append({'id': r['id'], 'file': e['file'],
                                    'line': e['line']})
        prev_ref = old.get('product_main')
    else:
        prev_ref = None

    # Результат дрейфа нельзя хранить в поле, которое обнуляется при перепрогоне на том
    # же коммите: сравнение «с прошлым запуском» на нём всегда даёт ноль. Поэтому то, что
    # сделал дрейф от предыдущего чекпойнта, живёт отдельно и переживает повторные прогоны.
    carried_ref, carried_changed = prev_ref, changed
    old_payload = {}
    if prev.is_file():
        old_payload = json.loads(prev.read_text(encoding='utf-8'))
    if old_payload.get('previous_ref_of_drift'):
        carried_ref = old_payload['previous_ref_of_drift']
        carried_changed = old_payload.get('changed_vs_previous_ref') or carried_changed
    payload = {
        'product_main': commit,
        'previous_ref': prev_ref,
        'rows': out,
        'cited_lines': cited,
        'changed_since_previous': changed,
        'changed_vs_previous_ref': carried_changed,
        'previous_ref_of_drift': carried_ref,
        'method': 'sha1 обрезанной строки; changed_since_previous — с прошлым запуском, '
                  'changed_vs_previous_ref — с предыдущим чекпойнтом, переживает перепрогоны',
    }
    prev.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'отпечатки @ {commit}: строк {cited}, изменилось с {prev_ref}: {len(changed)}')
    for c in changed:
        print(f"  ИЗМЕНИЛОСЬ {c['id']} {c['file']}:{c['line']}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
