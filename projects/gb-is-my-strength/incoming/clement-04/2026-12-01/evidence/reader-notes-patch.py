#!/usr/bin/env python3
"""Проверка патча `patches/reader-notes.patch` на клоне продукта.

Патч убирает две внутренние пометы из читаемого текста (C4-23 и C4-21). Проверяется
не «патч выглядит правильно», а три вещи:

1. `git apply --check` проходит (патч ложится на этот коммит);
2. после применения обеих строк в файле больше нет;
3. изменились ровно две строки — патч не трогает больше, чем обещает.

    python3 evidence/reader-notes-patch.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
PATCH = HERE.parent / 'patches' / 'reader-notes.patch'
TARGET = 'src/content/articles/vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti.mdx'
MUST_GO = ['ARENA AUDIT-2 Rev.4', 'далее следует проверить по 1689 и Гиллу']


def apply_blocks(text, hunks):
    lines = text.splitlines(True)
    for hunk in hunks:
        old = [t for op, t in hunk if op in '=-']
        new = [t for op, t in hunk if op in '=+']
        for j in range(0, len(lines) - len(old) + 1):
            if lines[j:j + len(old)] == old:
                lines[j:j + len(old)] = new
                break
        else:
            raise SystemExit(f'не нашёл контекст хунка: {old[:1]}')
    return ''.join(lines)


def parse(text):
    body = text.splitlines(True)
    start = next(i for i, l in enumerate(body) if l.startswith('@@'))
    hunks, cur = [], None
    for line in body[start:]:
        if line.startswith('@@'):
            cur = []
            hunks.append(cur)
            continue
        if cur is None:
            continue
        if line.startswith(' ') or line.startswith('-') or line.startswith('+'):
            cur.append((line[0], line[1:]))
        elif line.startswith('\\'):
            continue
        elif line.strip() == '':
            continue
    return hunks


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    if not (root / 'src' / 'pages').is_dir():
        print(f'ОТКАЗ: в {root} нет src/pages — это не дерево продукта', file=sys.stderr)
        return 2
    check = subprocess.run(['git', '-C', str(root), 'apply', '--check', str(PATCH)],
                           capture_output=True, text=True)
    applies = check.returncode == 0
    if not applies:
        print(f'ОТКАЗ: патч не ложится: {check.stderr.strip()[:200]}', file=sys.stderr)
        return 1
    hunks = parse(PATCH.read_text(encoding='utf-8'))
    before = (root / TARGET).read_text(encoding='utf-8')
    after = apply_blocks(before, hunks)
    remaining = [s for s in MUST_GO if s in after]
    changed = sum(1 for a, b in zip(before.splitlines(), after.splitlines()) if a != b)
    same_len = len(before.splitlines()) == len(after.splitlines())
    payload = {
        'product_main': commit,
        'patch': 'patches/reader-notes.patch',
        'applies_clean': applies,
        'target': TARGET,
        'hunks': len(hunks),
        'lines_changed': changed,
        'same_line_count': same_len,
        'strings_removed': [s for s in MUST_GO if s not in after],
        'strings_still_present': remaining,
        'closes': ['C4-23', 'C4-21'],
        'note': 'C4-01 и C4-09 патчем не закрываются: там надо менять формулировки '
                'редакционным решением, а не удалять техническую помету',
    }
    (HERE / 'reader-notes-patch.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"патч @ {commit}: ложится {'да' if applies else 'нет'}, хунков {len(hunks)}, "
          f"строк изменено {changed}, снято {len(payload['strings_removed'])} из {len(MUST_GO)}")
    if remaining:
        print('ОСТАЛОСЬ В ТЕКСТЕ:', remaining)
        return 1
    if changed != 2 or not same_len:
        print(f'ОТКАЗ: изменено {changed} строк (ожидалось 2), число строк совпадает: {same_len}')
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
