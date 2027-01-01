#!/usr/bin/env python3
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
PROJECT_REQUIRED = (
    'README.md', 'PROJECT_META.yml', 'DOC_MAP.md', 'WORK_QUEUE.md',
    'incoming', 'working', 'verification', 'verified', 'repairs', 'reverify', 'legacy', 'archive',
    'verified/MASTER_BUG_MATRIX.md', 'verified/SYSTEM_THEMES.md',
    'verified/CLOSURE_LEDGER.md',
)


def first_symlink(path: Path, root: Path) -> Path | None:
    """Return the first linked component between a trusted root and path."""
    try:
        components = path.relative_to(root).parts
    except ValueError:
        return path
    current = root
    for component in components:
        current = current / component
        if current.is_symlink():
            return current
    return None


def structure_errors(root: Path) -> list[str]:
    errors: list[str] = []
    projects = root / 'projects'
    for relative, label in (
        ('README.md', 'root README.md'),
        ('PROJECT_REGISTRY.md', 'PROJECT_REGISTRY.md'),
    ):
        path = root / relative
        if path.is_symlink() or not path.is_file():
            errors.append(f'Missing {label} (regular file required)')
    if projects.is_symlink() or not projects.is_dir():
        errors.append('Missing projects/ directory (regular directory required)')
        return errors

    for project in projects.iterdir():
        if project.is_symlink():
            if not project.name.startswith('_'):
                errors.append(f'{project}: project directory must not be a symbolic link')
            continue
        if not project.is_dir() or project.name.startswith('_'):
            continue
        for rel in PROJECT_REQUIRED:
            path = project / rel
            linked = first_symlink(path, project)
            if linked is not None:
                errors.append(f'{project}: {rel} crosses symbolic link {linked.relative_to(project)}')
                continue
            expected_file = bool(Path(rel).suffix)
            if not (path.is_file() if expected_file else path.is_dir()):
                kind = 'file' if expected_file else 'directory'
                errors.append(f'{project}: missing {rel} ({kind} required)')
    return errors


def main() -> int:
    errors = structure_errors(ROOT)
    if errors:
        print('AUDITREPO STRUCTURE CHECK: FAIL')
        for error in errors:
            print('-', error)
        return 1
    print('AUDITREPO STRUCTURE CHECK: PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())
