#!/usr/bin/env python3
"""Один вход, все переписи: перемерить пакет на заданном коммите продукта.

Порядок важен и объяснён: сначала цензы (они не зависят от предыдущих снимков), потом
отпечатки (они сравниваются с предыдущим снимком и перезаписывают его), и только в конце
самопроверка — ей нужны все файлы уже в новом состоянии.

    python3 evidence/reproduce.py <клон-продукта> <коммит>

Код возврата — код последней упавшей команды, иначе 0.
"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def check_clone_is_complete(root, ref):
    """Отказ, если клон неполный.

    Переписи ходят по всему дереву: ценз мёртвых исходников, отпечатки, покрытие. На
    разряженном клоне (sparse checkout) они не падают — они молча считают меньше файлов,
    и разница выглядит как дрейф продукта. Именно так однажды вышло «свидетелей 189
    вместо 192»: три файла просто не были выкачаны.
    """
    drift = json.loads((HERE / 'product-main-drift.json').read_text(encoding='utf-8'))
    expected = None
    for key, cp in drift.items():
        if not key.startswith('checkpoint') or not isinstance(cp, dict):
            continue
        if cp.get('product_main') == ref:
            expected = (cp.get('tree') or {}).get('current_blobs')
    if not expected:
        return 0
    out = subprocess.run(['git', '-C', str(root), 'ls-files'], capture_output=True, text=True)
    if out.returncode:
        print(f'   не смог перечислить файлы клона: {out.stderr.strip()[:120]}')
        return 1
    actual = len([l for l in out.stdout.splitlines() if l.strip()])
    if actual != expected:
        print(f'   ОТКАЗ: в клоне {actual} файлов, у продукта на {ref} — {expected}.')
        print('   Неполный клон (sparse) уменьшает знаменатели, и разница выглядит как дрейф.')
        return 1
    print(f'   клон полный: {actual} файлов, как у продукта на {ref}')
    return 0


def run(args, note):
    print(f'\n=== {note}: {" ".join(args)}')
    proc = subprocess.run([sys.executable] + args, capture_output=True, text=True)
    tail = (proc.stdout or '').strip().splitlines()
    for line in tail[-6:]:
        print('   ', line)
    if proc.returncode:
        print(f'    ОТКАЗ (код {proc.returncode})')
        if proc.stderr.strip():
            print('   ', proc.stderr.strip().splitlines()[-1])
    return proc.returncode


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    root, ref = sys.argv[1], sys.argv[2]
    steps = [
        (['locator-sweep.py'], 'locator всех строк приёмки'),
        (['route-coverage.py'], 'покрытие 16 маршрутов'),
        (['recount-lang-16.py'], 'ценз языка частей'),
        (['lang-script-split.py'], 'разбивка неразмеченного по письменности'),
        (['lang-fix-cost.py'], 'цена правки: атрибуты против обёрток'),
        (['lang-attribute-usage.py'], 'какие значения lang приняты в проекте'),
        (['url-layer-cost.py'], 'цена выравнивания нумерации Gill'),
        (['reader-notes-patch.py'], 'патч внутренних помет ложится и снимает обе'),
        (['list-gates.py'], 'указатель гейтов (GATES.md) собран из кода'),
        (['recount-author-meta.py'], 'ценз роли автора'),
        (['dead-sources.py'], 'мёртвые исходники'),
        (['dead-source-spotcheck.py'], 'выборочная проверка мёртвых исходников руками'),
        (['file-fingerprints.py'], 'отпечатки цитируемых файлов'),
        (['line-fingerprints.py'], 'отпечатки цитируемых строк'),
        (['verify-evidence.py'], 'самопроверка пакета'),
    ]
    failed = []
    if check_clone_is_complete(root, ref):
        print('\n=== ИТОГ: клон неполный, переписи не запускались')
        return 1
    for args, note in steps:
        if not (HERE / args[0]).is_file():
            print(f'=== {note}: файла {args[0]} нет')
            failed.append(args[0])
            continue
        code = 0 if args[0] == 'verify-evidence.py' else run(
            [str(HERE / args[0]), root, ref], note)
        if args[0] == 'verify-evidence.py':
            code = run([str(HERE / args[0])], note)
        if code:
            failed.append(args[0])
    print('\n=== ИТОГ:', 'всё воспроизведено' if not failed else f'упало: {failed}')
    return 0 if not failed else 1


if __name__ == '__main__':
    raise SystemExit(main())
