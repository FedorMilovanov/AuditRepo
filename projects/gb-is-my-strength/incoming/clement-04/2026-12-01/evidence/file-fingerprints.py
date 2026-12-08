#!/usr/bin/env python3
"""Отпечатки **файлов**, на которые ссылается пакет, а не только строк.

Пробел, ради которого скрипт написан: коммит продукта `e709e02` изменил
`src/components/journal/G3Dossier.astro` — файл, который цитируют ценз языка,
ценз времени чтения и отрицательная находка про подпись обложки. Ни один мой гейт
этого не заметил: отпечатки строк покрывали только locator'ы с номерами строк.

Скрипт собирает имена файлов из `evidence/*.json` и `evidence/*.jsonl`, находит их в
дереве продукта и пишет sha1 содержимого. Сравнение с предыдущим снимком показывает,
какие **цитируемые файлы** продукт тронул.

    python3 evidence/file-fingerprints.py <клон-продукта> <коммит>
"""
import hashlib
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
NAME = re.compile(r'([A-Za-z0-9_\-]+\.(?:astro|mdx|ts|tsx|json|css|mjs|py))(?![A-Za-z0-9_])')
# Файлы самого пакета — не продукт, их отпечатки не нужны.
OWN = {p.name for p in HERE.iterdir() if p.is_file()} | {
    p.name for p in (HERE.parent / 'proposals').iterdir() if p.is_file()}


# Файлы, которые цитирует **доказательство**, а не примечание о дрейфе.
# `product-main-drift.json` и отчёты называют изменённые файлы по построению: если
# включить их в свидетели, каждый дрейф «попадает в свидетеля» сам собой, и метрика
# перестаёт что-либо значить. Первая версия этого скрипта так и сделала.
WITNESS_SOURCES = {
    'admission-table.json', 'scripture-and-copy-findings.jsonl', 'row-line-verification.json',
    'row-locator-verification.json', 'citation-recheck.json', 'lang-of-parts-census.json',
    'lang-of-parts-census-16.json', 'reading-time-census.json', 'author-meta-census.json',
    'claim-markers.json', 'marker-widening.json', 'duplicate-sources.json',
    'gate-softness.json', 'peer-reconciliation.json', 'locator-recheck.json',
    'reproducibility.json', 'article-like-census-and-groups.json',
    'russyn-corpus-mixed-script.json', 'patch-applies.json', 'line-fingerprints.json',
}


def cited_names():
    names = set()
    for path in list(HERE.glob('*.json')) + list(HERE.glob('*.jsonl')):
        if path.name not in WITNESS_SOURCES:
            continue
        text = path.read_text(encoding='utf-8', errors='replace')
        for m in NAME.findall(text):
            if m not in OWN:
                names.add(m)
    return names


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    ref = sys.argv[2]
    if not (root / 'src').is_dir():
        print(f'ОТКАЗ: в {root} нет src; отпечатки не пишутся', file=sys.stderr)
        return 2
    index = {}
    for p in root.rglob('*'):
        if p.is_file() and '.git' not in p.parts:
            index.setdefault(p.name, []).append(p)

    files, missing = [], []
    for name in sorted(cited_names()):
        hits = index.get(name)
        if not hits:
            missing.append(name)
            continue
        for p in hits:
            data = p.read_bytes()
            files.append({
                'file': str(p.relative_to(root)),
                'sha1': hashlib.sha1(data).hexdigest()[:12],
                'bytes': len(data),
            })

    prev_path = HERE / 'file-fingerprints.json'
    changed, prev_ref = [], None
    carried = []
    if prev_path.is_file():
        old = json.loads(prev_path.read_text(encoding='utf-8'))
        prev_ref = old.get('product_ref')
        old_map = {f['file']: f['sha1'] for f in old.get('files', [])}
        for f in files:
            if f['file'] in old_map and old_map[f['file']] != f['sha1']:
                changed.append(f['file'])
        # Повторный прогон на том же коммите обнуляет `changed_since_previous`:
        # сравнивать уже не с чем. Поэтому то, что сделал сам дрейф, хранится отдельно
        # и переживает повторные прогоны — иначе чекпойнт и отпечатки расходятся.
        if prev_ref == ref:
            carried = old.get('changed_vs_previous_ref') or []

    payload = {
        'product_ref': ref,
        'previous_ref': prev_ref,
        'files': files,
        'cited_files': len(files),
        'missing': missing,
        'changed_since_previous': changed,
        'changed_vs_previous_ref': carried if prev_ref == ref else changed,
        'previous_ref_of_drift': (old.get('previous_ref_of_drift') if prev_ref == ref
                                  else prev_ref),
        'method': 'sha1 содержимого каждого файла, который цитирует пакет',
    }
    prev_path.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'отпечатки файлов @ {ref}: цитируемых {len(files)}, без файла {len(missing)}, '
          f'изменилось с {prev_ref}: {len(changed)}')
    for c in changed:
        print(f'  ИЗМЕНИЛСЯ {c}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
