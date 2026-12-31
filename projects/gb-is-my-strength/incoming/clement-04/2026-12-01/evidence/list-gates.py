#!/usr/bin/env python3
"""Указатель гейтов: что именно проверяет самопроверка.

`verify-evidence.py` — 1100 строк и 140 вызовов `fail()`. Проверяющему невозможно понять,
что в нём проверяется, не прочитав всё; а мне — увидеть, что два гейта стерегут одно и то же.

Скрипт разбирает файл как текст (не импортирует его: импорт выполнял бы проверки) и пишет
`evidence/GATES.md` — по строке на каждую функцию `check_*`: имя, докстринг первой строкой и
перечень сообщений, которые она умеет выдавать.

Гейт в самопроверке требует, чтобы указатель не отставал: число гейтов в файле и в GATES.md
совпадает, и ни одна функция не забыта.

    python3 evidence/list-gates.py
"""
import ast
import json
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
SOURCE = HERE / 'verify-evidence.py'
OUT_MD = HERE / 'GATES.md'
OUT_JSON = HERE / 'gates-index.json'

CLASSES = {
    'package': 'целостность пакета',
    'evidence': 'свидетельства и цензы',
    'report': 'отчёт и таблица приёмки',
    'handoff': 'вход и состояние',
    'drift': 'дрейф и отпечатки',
    'corrections': 'журнал исправлений',
    'proposal': 'предложения в MASTER',
    'lang': 'язык и разметка',
}


def fail_messages(node):
    out = []
    for sub in ast.walk(node):
        if isinstance(sub, ast.Call) and getattr(sub.func, 'id', '') == 'fail' and sub.args:
            first = sub.args[0]
            if isinstance(first, ast.Constant) and isinstance(first.value, str):
                out.append(first.value)
            elif isinstance(first, ast.JoinedStr):
                parts = [v.value for v in first.values
                         if isinstance(v, ast.Constant) and isinstance(v.value, str)]
                out.append(''.join(parts).strip())
    return out


def main() -> int:
    text = SOURCE.read_text(encoding='utf-8')
    tree = ast.parse(text)
    gates = []
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name.startswith('check_'):
            doc = (ast.get_docstring(node) or '').strip().splitlines()
            gates.append({
                'function': node.name,
                'line': node.lineno,
                'purpose': doc[0] if doc else '—',
                'messages': sorted(set(fail_messages(node))),
            })
    total_messages = len(re.findall(r'fail\(', text))
    index = {'gates': len(gates),
             'fail_calls': total_messages,
             'source': 'evidence/verify-evidence.py'}
    OUT_JSON.write_text(json.dumps(index, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    lines = ['# Указатель гейтов самопроверки', '',
             f'Источник: `evidence/verify-evidence.py` (строка файла в скобках). '
             f'Гейтов: **{len(gates)}**; вызовов `fail()`: **{total_messages}**.', '',
             'Файл собран скриптом `evidence/list-gates.py`; самопроверка падает, если указатель '
             'разошёлся с кодом.', '']
    for gate in gates:
        lines.append(f"## `{gate['function']}` (:{gate['line']})")
        lines.append('')
        lines.append(gate['purpose'])
        if gate['messages']:
            lines.append('')
            lines.append('Ловит:')
            for msg in gate['messages'][:6]:
                lines.append(f'- {msg[:160]}')
            if len(gate['messages']) > 6:
                lines.append(f'- … ещё {len(gate["messages"]) - 6}')
        lines.append('')
    OUT_MD.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f'указатель: гейтов {len(gates)}, вызовов fail() {total_messages} → evidence/GATES.md')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
