#!/usr/bin/env python3
"""Один вход, все переписи: перемерить пакет на заданном коммите продукта.

Порядок важен и объяснён: сначала цензы (они не зависят от предыдущих снимков), потом
отпечатки (они сравниваются с предыдущим снимком и перезаписывают его), и только в конце
самопроверка — ей нужны все файлы уже в новом состоянии.

    python3 evidence/reproduce.py <клон-продукта> <коммит>

Код возврата — код последней упавшей команды, иначе 0.
"""
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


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
        (['recount-author-meta.py'], 'ценз роли автора'),
        (['dead-sources.py'], 'мёртвые исходники'),
        (['file-fingerprints.py'], 'отпечатки цитируемых файлов'),
        (['line-fingerprints.py'], 'отпечатки цитируемых строк'),
        (['verify-evidence.py'], 'самопроверка пакета'),
    ]
    failed = []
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
