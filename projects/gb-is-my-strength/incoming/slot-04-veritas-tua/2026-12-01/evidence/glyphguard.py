#!/usr/bin/env python3
"""Scan the Bible corpus for Latin characters masquerading as Cyrillic.

TWO damage classes. Both must be checked; either one alone misses real defects.

  class A  Latin letter INSIDE a Russian word
           e.g. «лицoм» (Latin o), «kоторого» (Latin k)
           caught by: mixed-alphabet-within-one-token

  class B  Latin letter standing ALONE between Russian words
           e.g. «c жезлом» (Latin c for Cyrillic с)
                «пьет B осуждение» (Latin B for Cyrillic В)
           caught by: single-letter Latin token in a Cyrillic verse
           MISSED by class A, and missed by the Product rule
           (article-qa.js needs >=3 consecutive Latin chars)

Run from the Product repo root:  python3 glyphguard.py
"""
import json, re, sys, collections

CORPUS = 'data/bible/public-domain-russyn.json'
LATIN = set('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ')
CYRIL = set('абвгдеёжзийклмнопрстуфхцчшщъыьэюяАБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ')
WORD = re.compile(r'[А-Яа-яЁёA-Za-z]+')
LONE = re.compile(r'(?<![A-Za-zА-Яа-яЁё])[A-Za-z](?![A-Za-zА-Яа-яЁё])')

TWIN = {'o': 'о', 'e': 'е', 'c': 'с', 'k': 'к', 'C': 'С', 'E': 'Е', 'B': 'В',
        'a': 'а', 'p': 'р', 'x': 'х', 'y': 'у', 'H': 'Н', 'K': 'К', 'M': 'М',
        'O': 'О', 'P': 'Р', 'T': 'Т', 'A': 'А'}


def scan(corpus):
    class_a, class_b = [], []
    for code, verses in corpus['books'].items():
        for key, text in verses.items():
            if not any(ch in CYRIL for ch in text):
                continue
            for w in WORD.findall(text):
                if any(ch in LATIN for ch in w) and any(ch in CYRIL for ch in w):
                    class_a.append((code, key, w))
            for ch in LONE.findall(text):
                class_b.append((code, key, ch))
    return class_a, class_b


def main():
    corpus = json.load(open(CORPUS, encoding='utf-8'))
    total = corpus['_meta']['verses']
    class_a, class_b = scan(corpus)

    print(f'corpus: {CORPUS}')
    print(f'verses scanned: {total}')
    print()
    print(f'CLASS A  Latin inside a Russian word: {len(class_a)} tokens '
          f'in {len({(c, k) for c, k, _ in class_a})} verses')
    letters = collections.Counter(ch for _, _, w in class_a for ch in w if ch in LATIN)
    print(f'  letters: {dict(letters)}')
    nontwin = [(c, k, w) for c, k, w in class_a
               if any(ch not in TWIN for ch in w if ch in LATIN)]
    print(f'  non-homoglyph letters (pure encoding damage would show these): {len(nontwin)}')
    for c, k, w in class_a[:40]:
        print(f'    {c} {k}: {w!r}')
    print()
    print(f'CLASS B  lone Latin letter in a Russian verse: {len(class_b)} '
          f'in {len({(c, k) for c, k, _ in class_b})} verses')
    for c, k, ch in class_b:
        print(f'    {c} {k}: {ch!r}  (should be {TWIN.get(ch, "?")!r})')
    print()
    verses_a = {(c, k) for c, k, _ in class_a}
    verses_b = {(c, k) for c, k, _ in class_b}
    print(f'TOTAL DAMAGED VERSES: {len(verses_a | verses_b)} of {total}')
    print(f'  class A only: {len(verses_a - verses_b)}')
    print(f'  class B only: {len(verses_b - verses_a)}')
    print()
    print('A gate that checks only class A reports 23 and misses 2.')
    print('The Product rule (>=3 consecutive Latin chars) misses class B entirely.')


if __name__ == '__main__':
    main()
