#!/usr/bin/env python3
"""§AL — an experiment is only as good as the tree it runs on.

§AK published a headline («the baseline gate is inverted») that was an artefact
of my own scratch copy: I copied four directories, the script walks the
repository root, and 43 baseline pages then looked missing. The copy was wrong,
not the gate. §AI's mutation experiment uses the same technique — copy, mutate,
observe — and survived that lesson only because I went back and re-ran it on a
full copy. It had no way to tell me the copy was unfaithful.

This file is the missing half of both: a FIDELITY MANIFEST and a CHECKER.

    --manifest <dir>   walk a tree and record a digest of its inventory
    --check <dir>      compare a tree against a recorded manifest
    --extract <tree> <dest>         faithful copy (everything but .git/node_modules)
    --extract <tree> <dest> --only=a,b
                                    partial copy, which must DECLARE itself

The rule being enforced: an experiment either runs on a faithful copy, or it
says out loud which roots it left out, and a checker that consumes a partial
manifest REFUSES rather than reporting a result derived from it.

Usage examples (all paths explicit; nothing defaults to a guess about Product):

    python3 copy-fidelity.py --manifest /home/user/gbs        > manifest.txt
    python3 copy-fidelity.py --check /tmp/full    --against manifest.txt
    python3 copy-fidelity.py --extract /home/user/gbs /tmp/full

Exit: 0 = faithful/matching; 1 = differs; 2 = refused (missing manifest, empty
tree — §AD: an empty tree never reads as faithful).
"""
import hashlib
import json
import os
import sys

SKIP = {'.git', 'node_modules'}


def inventory(root, only=None, exclude=()):
    """Digest of relative path + size for every file, sorted.

    Size, not content hash: the question is «is this the same tree shape», and
    hashing 600 MB of a repository to answer it would make the check itself the
    expensive thing. Content hashes are used only for the roots a caller names.

    §AM added the symlink rows. The first version of this manifest DROPPED
    them, and `images/articles/genesis6` is a committed link to a directory:
    os.walk files it under `dirs`, refuses to descend (followlinks=False), and
    the path then existed in NO row at all. A copy missing that path certified
    as FAITHFUL, and the count 3929 that §AL published was one short of the
    tracked total. A tree's file count is not a fact about files.
    """
    rows = []
    if not os.path.isdir(root):
        return rows
    for base, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in SKIP and d not in exclude)
        rel_base = os.path.relpath(base, root)
        if only is not None:
            top = rel_base.split(os.sep)[0]
            if rel_base != '.' and top not in only:
                dirs[:] = []
                continue
        # A symlink pointing at a DIRECTORY arrives in `dirs`, not in `files`,
        # and os.walk (followlinks=False) then refuses to descend — so the path
        # disappeared from the manifest completely. `images/articles/genesis6`
        # is exactly this: a committed link to public/images/articles/genesis6.
        # Record it and prune it from the descent.
        for name in list(dirs):
            path = os.path.join(base, name)
            if os.path.islink(path):
                dirs.remove(name)
                rel = os.path.normpath(os.path.join(rel_base, name)).replace(os.sep, '/')
                rows.append('%s\t-> %s' % (rel, os.readlink(path)))
        dirs.sort()
        for name in sorted(files):
            # The guard's own control files are not part of the tree being
            # certified. Excluding them is what stops a false DIFFERS when the
            # manifest is written INSIDE the scratch copy — which is how this
            # checker first reported itself as an unfaithful tree.
            if name in ('.copy-fidelity-partial', '.fidelity.json'):
                continue
            # SKIP is applied to DIRECTORIES above; a `.git` that is a FILE —
            # which is what a git worktree has instead of a directory — slipped
            # into `files` and was counted. prepare() skips `.git` unconditionally,
            # so the copy always had exactly one fewer row and every fidelity
            # check said DIFFERS. Found 2026-12-09 by counting both sides and
            # diffing the path sets: ['..git'] was the whole difference.
            if name in SKIP:
                continue
            path = os.path.join(base, name)
            if os.path.islink(path):
                # §AM found this: the manifest used to DROP symlinks silently, so
                # a tree missing `images/articles/genesis6` (a committed
                # symlink) would certify as faithful. A file is not the same
                # thing as its target. Recorded by its own link text, which is
                # what git stores for mode 120000 and what a copy must preserve.
                try:
                    target = os.readlink(path)
                except OSError:
                    continue
                rel = os.path.normpath(os.path.join(rel_base, name)).replace(os.sep, '/')
                rows.append('%s\t-> %s' % (rel, target))
                continue
            try:
                size = os.path.getsize(path)
            except OSError:
                continue
            rel = os.path.normpath(os.path.join(rel_base, name)).replace(os.sep, '/')
            rows.append('%s\t%d' % (rel, size))
    return rows


def digest(rows):
    h = hashlib.sha256()
    for row in rows:
        h.update((row + '\n').encode('utf-8'))
    return h.hexdigest()


def main(argv):
    if '--manifest' in argv:
        root = argv[argv.index('--manifest') + 1]
        only = None
        for a in argv:
            if a.startswith('--only='):
                only = set(a.split('=', 1)[1].split(','))
        rows = inventory(root, only)
        if not rows:
            print('REFUSED: no files under %s — an empty tree is not a manifest.' % root)
            return 2
        # Partial-ness is discovered FROM THE TREE, not asserted by the caller.
        marker = os.path.join(root, '.copy-fidelity-partial')
        marker_text = open(marker, encoding='utf-8').read().strip() if os.path.exists(marker) else None
        is_partial = (only is not None) or (marker_text is not None)
        omitted = marker_text if marker_text else (
            '(all roots except: %s)' % ','.join(sorted(only)) if only is not None else None)
        print(json.dumps({
            'root': os.path.abspath(root),
            'partial': is_partial,
            'omitted': omitted,
            'files': len(rows),
            'sha256': digest(rows),
        }, indent=2, ensure_ascii=False))
        return 0

    if '--check' in argv:
        root = argv[argv.index('--check') + 1]
        if '--against' not in argv:
            print('REFUSED: --check needs --against <manifest.txt>.')
            return 2
        path = argv[argv.index('--against') + 1]
        if not os.path.isfile(path):
            print('REFUSED: manifest %s not found.' % path)
            return 2
        recorded = json.load(open(path, encoding='utf-8'))
        if recorded.get('partial'):
            # This is the whole point. A partial manifest cannot certify a tree.
            print('REFUSED: the recorded manifest is PARTIAL (%s).' % recorded.get('omitted'))
            print('  A partial copy cannot license a claim about the whole tree —')
            print('  that is exactly how §AK reported an inverted gate.')
            return 2
        rows = inventory(root)
        if not rows:
            print('REFUSED: %s holds no files — an empty tree never matches.' % root)
            return 2
        got = {'files': len(rows), 'sha256': digest(rows)}
        same = (got['files'] == recorded['files'] and got['sha256'] == recorded['sha256'])
        print('recorded: %d files, sha256 %s' % (recorded['files'], recorded['sha256'][:16]))
        print('measured: %d files, sha256 %s' % (got['files'], got['sha256'][:16]))
        if same:
            print('VERDICT: FAITHFUL — same inventory as the recorded tree')
            return 0
        print('VERDICT: DIFFERS — this copy is not the tree the manifest describes')
        if got['files'] < recorded['files']:
            print('  the copy is SMALLER than the original: %d files missing'
                  % (recorded['files'] - got['files']))
            print('  an experiment on this copy may be measuring the copy, not the tree')
        return 1

    if '--extract' in argv:
        i = argv.index('--extract')
        if len(argv) < i + 3:
            print('REFUSED: --extract needs <source> <dest>.')
            return 2
        src, dest = argv[i + 1], argv[i + 2]
        only = None
        for a in argv:
            if a.startswith('--only='):
                only = set(a.split('=', 1)[1].split(','))
        if not os.path.isdir(src):
            print('REFUSED: source %s is not a directory.' % src)
            return 2
        copied = 0
        for name in sorted(os.listdir(src)):
            if name in SKIP:
                continue
            if only is not None and name not in only:
                continue
            s = os.path.join(src, name)
            d = os.path.join(dest, name)
            if os.path.isdir(s):
                import shutil
                shutil.copytree(s, d, symlinks=True)
            else:
                import shutil
                shutil.copy2(s, d)
            copied += 1
        if copied == 0:
            print('REFUSED: nothing copied — refusing to present an empty copy as one.')
            return 2
        if only is not None:
            # WITHOUT THIS MARKER THE GUARD HAS THE SAME HOLE AS §AK ITSELF.
            # First version: --extract --only=src,data,scripts,public,css made a
            # partial copy, and --manifest then recorded it as `partial: false`
            # with 2175 files, so --check certified it as FAITHFUL. A partial
            # tree that describes itself as complete is exactly the artefact
            # that produced a wrong headline. The omission is now a property of
            # the COPY, not a parameter of the command that made it.
            with open(os.path.join(dest, '.copy-fidelity-partial'), 'w', encoding='utf-8') as fh:
                fh.write('omitted: all roots except %s\n' % ','.join(sorted(only)))
        print('copied %d top-level entries from %s to %s%s'
              % (copied, src, dest, '' if only is None else ' (PARTIAL: %s)' % ','.join(sorted(only))))
        return 0

    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv))
