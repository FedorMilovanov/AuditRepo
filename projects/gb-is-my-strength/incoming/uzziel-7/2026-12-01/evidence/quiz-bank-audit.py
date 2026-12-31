#!/usr/bin/env python3
"""quiz-bank-audit.py — SLOT 7 / УЗЗИЕЛЬ-7: extract every quiz bank question, check keys + refs."""
import json, re, sys

ROOT = '/home/user/gb-is-my-strength/'
FILES = [
    'src/components/article-pilots/antisovetov/AntisovetovPageHead.astro',
    'src/components/article-pilots/hermenevtika/HermenevtikaPageHead.astro',
    'src/components/nagornaya/chast-1/NagornayaChast1PageHead.astro',
    'src/components/nagornaya/chast-2/NagornayaChast2PageHead.astro',
    'src/components/nagornaya/chast-3/NagornayaChast3PageHead.astro',
    'src/components/nagornaya/chast-4/NagornayaChast4PageHead.astro',
    'src/components/nagornaya/chast-5/NagornayaChast5PageHead.astro',
    'src/data/pastor-series-quizzes.ts',
    'src/components/article-pilots/lot/lotQuiz.ts',
]

def extract_json_arrays(text, key='"questions"'):
    out = []
    for m in re.finditer(re.escape(key) + r'\s*:\s*\[', text):
        i = m.end() - 1
        depth = 0
        for j in range(i, len(text)):
            if text[j] == '[': depth += 1
            elif text[j] == ']':
                depth -= 1
                if depth == 0:
                    blob = text[i:j+1]
                    try:
                        out.append(json.loads(blob))
                    except Exception as e:
                        # try trailing-comma fix
                        blob2 = re.sub(r',\s*([\]}])', r'\1', blob)
                        try: out.append(json.loads(blob2))
                        except Exception as e2: out.append({'PARSE_ERROR': str(e2), 'preview': blob[:120]})
                    break
    return out

BOOKS = r'(?:Быт|Исх|Лев|Чис|Втор|Нав|Суд|Руф|1Цар|2Цар|3Цар|4Цар|1Пар|2Пар|Езд|Неем|Есф|Иов|Пс|Прит|Еккл|Песн|Ис|Иер|Плак|Иез|Дан|Ос|Иоил|Ам|Авд|Ион|Мих|Наум|Авв|Соф|Агг|Зах|Мал|Мф|Марк?|Лк|Ин|Деян|Рим|1Кор|2Кор|Гал|Еф|Флп|Кол|1Фес|2Фес|1Тим|2Тим|Тит|Флм|Евр|Иак|1Пет|2Пет|1Ин|2Ин|3Ин|Иуд|Отк)'
REF_RE = re.compile(BOOKS + r'\.?\s?\d{1,3}:\d{1,3}(?:\s?[–—-]\s?(?:\d{1,3}:)?\d{1,3})?')

total_q = 0
problems = []
ref_bank = {}
questions_out = []
for rel in FILES:
    text = open(ROOT + rel, encoding='utf8').read()
    banks = extract_json_arrays(text)
    if not banks:
        problems.append((rel, 'NO QUESTIONS ARRAY FOUND'))
        continue
    for b in banks:
        if isinstance(b, dict) and 'PARSE_ERROR' in b:
            problems.append((rel, 'PARSE_ERROR ' + b['PARSE_ERROR'][:60]))
            continue
        for q in b:
            total_q += 1
            qid = q.get('id', '?')
            opts = q.get('options', [])
            correct = q.get('correct')
            if not isinstance(correct, int) or correct < 0 or correct >= len(opts):
                problems.append((rel, f'{qid}: correct index {correct} out of range 0..{len(opts)-1}'))
            hay = json.dumps(q, ensure_ascii=False)
            for r in set(REF_RE.findall(hay)):
                ref_bank.setdefault(r, []).append(f'{rel}:{qid}')
            questions_out.append({
                'file': rel.split('/')[-1], 'id': qid,
                'question': q.get('question', '')[:110],
                'options': [o[:70] for o in opts],
                'correct': correct,
            })

print(json.dumps({
    'banks': len(FILES), 'totalQuestions': total_q,
    'problems': problems,
    'uniqueRefs': len(ref_bank),
    'refs': sorted(ref_bank.keys()),
}, ensure_ascii=False, indent=1))
json.dump(questions_out, open('/home/user/AuditRepo/projects/gb-is-my-strength/incoming/uzziel-7/2026-12-01/evidence/quiz-questions-extract.json', 'w'), ensure_ascii=False, indent=1)
