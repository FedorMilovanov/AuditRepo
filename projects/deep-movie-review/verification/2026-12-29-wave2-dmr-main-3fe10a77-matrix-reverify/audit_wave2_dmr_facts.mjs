#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const repoDir = process.argv[2] || '/tmp/dmr-current';
const outPath = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  'evidence/wave2-dmr-facts.json',
);

const head = execFileSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const subject = execFileSync('git', ['-C', repoDir, 'log', '-1', '--format=%s'], { encoding: 'utf8' }).trim();
const pr160Ancestor = (() => {
  try {
    execFileSync('git', ['-C', repoDir, 'merge-base', '--is-ancestor', 'c54249a', 'HEAD']);
    return true;
  } catch {
    return false;
  }
})();

const integrityTs = fs.readFileSync(path.join(repoDir, 'src/lib/film-article-integrity.ts'), 'utf8');
const reliabilityTs = fs.readFileSync(path.join(repoDir, 'src/lib/evidence-reliability.ts'), 'utf8');
const registryTs = fs.readFileSync(path.join(repoDir, 'src/data/film-registry.ts'), 'utf8');
const pkgIntegrityTs = fs.readFileSync(path.join(repoDir, 'src/lib/film-package-integrity.ts'), 'utf8');
const articleViewTsx = fs.readFileSync(path.join(repoDir, 'src/components/film-article/article-view.tsx'), 'utf8');
const inspectPdfPy = fs.readFileSync(path.join(repoDir, 'scripts/inspect-reading-pdf.py'), 'utf8');

const payload = {
  generatedAt: new Date().toISOString(),
  dmrMain: { head, subject, pr160MergedIntoMain: pr160Ancestor },
  movieEvidence: {
    absentFromMasterRequiresBasisAndModality:
      integrityTs.includes('const cited = [refs.length ? "evidence" : null, row.measurement ? "measurement" : null].filter(Boolean);') &&
      integrityTs.includes('row.absenceOf === "sound" && row.absenceBasis === "frame-sweep"'),
    unsignedCheckOneStepPenaltyStillAllowsHighWithoutUnrecorded:
      reliabilityTs.includes('const signed = basis.unrecorded?.length ? UNSIGNED_INFORMATION[recorded] : recorded;') &&
      reliabilityTs.includes('1: 2,') &&
      !reliabilityTs.includes('observations'),
  },
  movieReader: {
    globalArticleMeasuredValuesStillPassedWithoutSlug:
      registryTs.includes('articleMeasuredValues: trumanMeasuredDigitStrings,') &&
      pkgIntegrityTs.includes('measuredValues: options.articleMeasuredValues,'),
    articleViewStillBranchesOnRawBlockIdWithoutFilmSlug:
      articleViewTsx.includes('props.block.id === "truman-article-method-3" ? <OpeningKnowledgeDiagram /> : null'),
  },
  moviePdf: {
    inspectReadingPdfStillReliesOnManifestCountOnly:
      inspectPdfPy.includes('len(manifest.get("files", [])) != 17') &&
      inspectPdfPy.includes('len(output["matrixTextHashes"]) != 8') &&
      !inspectPdfPy.includes('EXPECTED_MATRIX_FILES'),
  },
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n');
console.log(JSON.stringify(payload, null, 2));
