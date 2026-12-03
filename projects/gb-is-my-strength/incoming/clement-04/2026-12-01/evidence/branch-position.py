#!/usr/bin/env python3
"""Положение ветки относительно `main` — измерением, а не по памяти.

Пишет `evidence/branch-position.json`: сколько коммитов впереди и позади,
на каком коммите мерили и как GitHub оценивает слияние.

    python3 evidence/branch-position.py FedorMilovanov/AuditRepo arena/042524a1-auditrepo
"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent


def main() -> int:
    repo = sys.argv[1] if len(sys.argv) > 1 else 'FedorMilovanov/AuditRepo'
    branch = sys.argv[2] if len(sys.argv) > 2 else 'arena/042524a1-auditrepo'
    cmp = json.loads(subprocess.run(
        ['gh', 'api', f'repos/{repo}/compare/main...{branch}'], check=True,
        capture_output=True, text=True).stdout)
    pr = json.loads(subprocess.run(
        ['gh', 'pr', 'list', '--repo', repo, '--head', branch, '--state', 'open',
         '--json', 'number,mergeable,mergeStateStatus'], check=True,
        capture_output=True, text=True).stdout or '[]')
    payload = {
        'repo': repo,
        'branch': branch,
        'head': cmp['commits'][-1]['sha'][:8] if cmp.get('commits') else None,
        'ahead': cmp.get('ahead_by'),
        'behind': cmp.get('behind_by'),
        'files_vs_main': len(cmp.get('files') or []),
        'mergeable': (pr[0]['mergeable'] if pr else None),
        'merge_state': (pr[0]['mergeStateStatus'] if pr else None),
    }
    (HERE / 'branch-position.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"{payload['head']}: ahead {payload['ahead']} / behind {payload['behind']}, "
          f"файлов {payload['files_vs_main']}, mergeable {payload['mergeable']}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
