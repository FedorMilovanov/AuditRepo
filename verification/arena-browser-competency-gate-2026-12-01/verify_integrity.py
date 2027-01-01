#!/usr/bin/env python3
"""Verify checksums and exact file inventory for this evidence package.

Run from any directory with:
  python3 verification/arena-browser-competency-gate-2026-12-01/verify_integrity.py

The checksum manifest and this verifier are the only intentionally excluded
files. All evidence, including README.md and REPORT.md, must be listed exactly
once in SHA256SUMS. --root exists to support isolated verifier tests.
"""
from __future__ import annotations

import argparse
import hashlib
import os
import pathlib
import re
import stat
import sys
from collections.abc import Iterable
from typing import NamedTuple

EXCLUDED = {"SHA256SUMS", "verify_integrity.py"}
LINE = re.compile(r"^([0-9a-f]{64})  (.+)$")


class Entry(NamedTuple):
    digest: str
    name: str
    path: pathlib.Path


def _reject_symlink_components(path: pathlib.Path) -> pathlib.Path:
    absolute = pathlib.Path(os.path.abspath(os.fspath(path)))
    current = pathlib.Path(absolute.anchor)
    for part in absolute.parts[1:]:
        current = current / part
        try:
            if stat.S_ISLNK(current.lstat().st_mode):
                raise ValueError(f"symlink path component is not allowed: {current}")
        except FileNotFoundError:
            continue
    return absolute


def _parse_name(raw: str, root: pathlib.Path, line_number: int) -> Entry:
    if "\\" in raw or "\x00" in raw or raw.startswith("/"):
        raise ValueError(f"line {line_number}: checksum path must be relative POSIX form: {raw!r}")
    name = raw[2:] if raw.startswith("./") else raw
    pure = pathlib.PurePosixPath(name)
    if (not name or pure.is_absolute() or not pure.parts
            or any(part in {"", ".", ".."} for part in pure.parts)
            or pure.as_posix() != name):
        raise ValueError(f"line {line_number}: unsafe or non-canonical checksum path: {raw!r}")
    if name in EXCLUDED:
        raise ValueError(f"line {line_number}: reserved verifier/manifest file must not be hashed: {raw!r}")
    path = root.joinpath(*pure.parts)
    try:
        path.relative_to(root)
    except ValueError as exc:
        raise ValueError(f"line {line_number}: checksum path escapes package root: {raw!r}") from exc
    return Entry("", name, path)


def _read_manifest(root: pathlib.Path) -> list[Entry]:
    manifest = root / "SHA256SUMS"
    try:
        st = manifest.lstat()
    except FileNotFoundError as exc:
        raise ValueError(f"checksum manifest is missing: {manifest}") from exc
    if not stat.S_ISREG(st.st_mode):
        raise ValueError(f"checksum manifest must be a regular non-symlink file: {manifest}")

    entries: list[Entry] = []
    seen: set[str] = set()
    for line_number, line in enumerate(manifest.read_text(encoding="utf-8").splitlines(), start=1):
        match = LINE.fullmatch(line)
        if not match:
            raise ValueError(f"line {line_number}: expected '<64 lowercase hex>  <relative path>'")
        digest, raw_name = match.groups()
        parsed = _parse_name(raw_name, root, line_number)
        if parsed.name in seen:
            raise ValueError(f"line {line_number}: duplicate checksum path: {parsed.name}")
        seen.add(parsed.name)
        entries.append(Entry(digest, parsed.name, parsed.path))
    if not entries:
        raise ValueError("checksum manifest is empty")
    return entries


def _regular_package_files(root: pathlib.Path) -> set[str]:
    found: set[str] = set()
    for current, directory_names, filenames in os.walk(root, topdown=True, followlinks=False):
        current_path = pathlib.Path(current)
        for name in list(directory_names):
            directory = current_path / name
            try:
                st = directory.lstat()
            except FileNotFoundError as exc:
                raise ValueError(f"package directory changed during inventory: {directory}") from exc
            if not stat.S_ISDIR(st.st_mode):
                raise ValueError(f"package tree contains a symlink or non-directory entry: {directory}")
        for name in filenames:
            file_path = current_path / name
            try:
                st = file_path.lstat()
            except FileNotFoundError as exc:
                raise ValueError(f"package file changed during inventory: {file_path}") from exc
            if not stat.S_ISREG(st.st_mode):
                raise ValueError(f"package tree contains a symlink or non-regular file: {file_path}")
            relative = file_path.relative_to(root).as_posix()
            if relative not in EXCLUDED:
                found.add(relative)
    return found


def _sha256(path: pathlib.Path) -> str:
    digest = hashlib.sha256()
    flags = os.O_RDONLY
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    fd = os.open(path, flags)
    try:
        st = os.fstat(fd)
        if not stat.S_ISREG(st.st_mode):
            raise ValueError(f"checksum target is not a regular file: {path}")
        with os.fdopen(fd, "rb", closefd=False) as stream:
            for block in iter(lambda: stream.read(1024 * 1024), b""):
                digest.update(block)
    finally:
        os.close(fd)
    return digest.hexdigest()


def verify(root: pathlib.Path) -> tuple[int, list[str]]:
    root = _reject_symlink_components(root)
    try:
        root_stat = root.lstat()
    except FileNotFoundError as exc:
        raise ValueError(f"package root does not exist: {root}") from exc
    if not stat.S_ISDIR(root_stat.st_mode):
        raise ValueError(f"package root must be a real directory: {root}")

    entries = _read_manifest(root)
    listed = {entry.name for entry in entries}
    actual = _regular_package_files(root)
    errors: list[str] = []

    for name in sorted(listed - actual):
        errors.append(f"listed file is missing: {name}")
    for name in sorted(actual - listed):
        errors.append(f"unlisted package file: {name}")
    for entry in entries:
        if entry.name not in actual:
            continue
        # Recheck each lexical component after inventory; the descriptor used
        # for hashing also uses O_NOFOLLOW to reject a swapped final symlink.
        _reject_symlink_components(entry.path)
        actual_digest = _sha256(entry.path)
        if actual_digest != entry.digest:
            errors.append(f"SHA-256 mismatch: {entry.name} ({actual_digest} != {entry.digest})")
    return len(entries), errors


def main(argv: Iterable[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=pathlib.Path, help=argparse.SUPPRESS)
    args = parser.parse_args(argv)
    default_root = pathlib.Path(__file__).absolute().parent
    try:
        count, errors = verify(args.root if args.root is not None else default_root)
    except Exception as exc:
        print(f"PACKAGE INTEGRITY: FAIL ({type(exc).__name__}: {exc})", file=sys.stderr)
        return 1
    if errors:
        print("PACKAGE INTEGRITY: FAIL")
        for error in errors:
            print(f"- {error}")
        return 1
    print(f"PACKAGE INTEGRITY: PASS ({count} evidence files; manifest and verifier excluded)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
