import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";

const repoDir = resolve(process.argv[2] || "/tmp/dmr-current");
const outDir = new URL("./evidence/", import.meta.url).pathname;
mkdirSync(outDir, { recursive: true });

function read(rel) {
  return readFileSync(join(repoDir, rel), "utf8");
}

function runCmd(cmd, args, allowFailure = false) {
  try {
    const stdout = execFileSync(cmd, args, { cwd: repoDir, encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
    return { exitCode: 0, stdout };
  } catch (err) {
    if (!allowFailure) throw err;
    return { exitCode: err.status ?? 1, stdout: err.stdout || "", stderr: err.stderr || "" };
  }
}

const headSha = runCmd("git", ["rev-parse", "HEAD"]).stdout.trim();
const pkg = JSON.parse(read("package.json"));
const lock = JSON.parse(read("package-lock.json"));

const lockVulnerablePins = [];
for (const [pkgPath, meta] of Object.entries(lock.packages || {})) {
  if (pkgPath.endsWith("/semver") || pkgPath.endsWith("/minimatch")) {
    lockVulnerablePins.push({
      path: pkgPath,
      version: meta.version,
      dev: Boolean(meta.dev),
      optional: Boolean(meta.optional),
    });
  }
}

const npmAuditAll = runCmd("npm", ["audit", "--audit-level=info", "--json"], true);
const npmAuditProd = runCmd("npm", ["audit", "--omit=dev", "--audit-level=info", "--json"], true);
const auditAllJson = JSON.parse(npmAuditAll.stdout || "{}");
const auditProdJson = JSON.parse(npmAuditProd.stdout || "{}");

const ciYml = read(".github/workflows/ci.yml");
const ciAuditLines = ciYml
  .split("\n")
  .map((line, i) => ({ lineNumber: i + 1, text: line }))
  .filter((x) => /npm audit/.test(x.text));

const pureNodeTests = runCmd(
  "node",
  [
    "--test",
    "tests/lock-libc.test.mjs",
    "tests/package-lock-root-contract.test.mjs",
    "tests/workflow-security-contract.test.mjs",
  ],
  true
);

const evidenceRel = read("src/lib/evidence-reliability.ts");
const filmRegistry = read("src/data/film-registry.ts");
const articleView = read("src/components/film-article/article-view.tsx");
const inspectPdf = read("scripts/inspect-reading-pdf.py");

const facts = {
  repo: "FedorMilovanov/DeepMovieReview",
  headSha,
  auditedAtUtc: new Date().toISOString(),
  packageOverrides: pkg.overrides || {},
  lockSemverAndMinimatchPins: lockVulnerablePins,
  ciBlockingAuditSteps: ciAuditLines,
  npmAuditAll: {
    exitCode: npmAuditAll.exitCode,
    metadata: auditAllJson.metadata,
    advisories: Object.fromEntries(
      Object.entries(auditAllJson.vulnerabilities || {}).map(([name, info]) => [
        name,
        {
          severity: info.severity,
          range: info.range,
          via: (info.via || []).map((v) =>
            typeof v === "string"
              ? v
              : { name: v.name, title: v.title, url: v.url, severity: v.severity, range: v.range }
          ),
        },
      ])
    ),
  },
  npmAuditProdOnly: {
    exitCode: npmAuditProd.exitCode,
    metadata: auditProdJson.metadata,
    advisories: Object.fromEntries(
      Object.entries(auditProdJson.vulnerabilities || {}).map(([name, info]) => [
        name,
        {
          severity: info.severity,
          range: info.range,
          via: (info.via || []).map((v) =>
            typeof v === "string"
              ? v
              : { name: v.name, title: v.title, url: v.url, severity: v.severity, range: v.range }
          ),
        },
      ])
    ),
  },
  pureNodeContractTests: {
    exitCode: pureNodeTests.exitCode,
    summaryLines: pureNodeTests.stdout
      .split("\n")
      .filter((l) => /^# (tests|pass|fail)\b/.test(l)),
  },
  existingMatrixRowConfirmation: {
    movieEvidenceUnrecordedPresent: /unrecorded/.test(evidenceRel),
    movieReaderGlobalMeasuredValues: /articleMeasuredValues:\s*trumanMeasuredDigitStrings/.test(filmRegistry),
    movieReaderRawBlockIdCheck: /block\.id\s*===\s*"truman-article-method-3"/.test(articleView),
    moviePdfCountOnlyCheck: /len\(manifest\.get\("files",\s*\[\]\)\)\s*!=\s*17/.test(inspectPdf),
  },
};

writeFileSync(join(outDir, "wave18-dmr-facts.json"), JSON.stringify(facts, null, 2) + "\n");
console.log(
  JSON.stringify(
    {
      headSha: facts.headSha,
      overrides: facts.packageOverrides,
      npmAuditAllExit: facts.npmAuditAll.exitCode,
      npmAuditAllMeta: facts.npmAuditAll.metadata?.vulnerabilities,
      npmAuditProdExit: facts.npmAuditProdOnly.exitCode,
      npmAuditProdMeta: facts.npmAuditProdOnly.metadata?.vulnerabilities,
      pureNodeTestsExit: facts.pureNodeContractTests.exitCode,
    },
    null,
    2
  )
);
