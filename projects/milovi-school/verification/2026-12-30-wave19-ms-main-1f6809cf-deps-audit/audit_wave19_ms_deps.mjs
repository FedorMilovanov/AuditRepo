import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";

const repoDir = resolve(process.argv[2] || "/tmp/ms-current");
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
const npmAudit = runCmd("npm", ["audit", "--audit-level=moderate", "--json"], true);
const auditJson = JSON.parse(npmAudit.stdout || "{}");

const workflowsUsingSecurityAudit = [];
for (const wf of ["ci.yml", "deep-polish-audit.yml", "deploy.yml", "gallery-quality.yml", "repository-hygiene.yml"]) {
  const txt = read(join(".github/workflows", wf));
  const lines = txt
    .split("\n")
    .map((line, i) => ({ lineNumber: i + 1, text: line }))
    .filter((x) => /audit:security|npm audit/.test(x.text));
  if (lines.length) workflowsUsingSecurityAudit.push({ workflow: wf, lines });
}

const facts = {
  repo: "FedorMilovanov/Milovi_School",
  headSha,
  auditedAtUtc: new Date().toISOString(),
  auditSecurityScript: pkg.scripts?.["audit:security"] || null,
  workflowsUsingSecurityAudit,
  npmAuditExitCode: npmAudit.exitCode,
  metadata: auditJson.metadata,
  vulnerabilities: Object.fromEntries(
    Object.entries(auditJson.vulnerabilities || {}).map(([k, v]) => [
      k,
      {
        severity: v.severity,
        range: v.range,
        via: (v.via || []).map((x) =>
          typeof x === "string"
            ? x
            : { name: x.name, title: x.title, url: x.url, severity: x.severity, range: x.range }
        ),
      },
    ])
  ),
};

writeFileSync(join(outDir, "wave19-ms-deps.json"), JSON.stringify(facts, null, 2) + "\n");
console.log(
  JSON.stringify(
    {
      headSha,
      auditSecurityScript: facts.auditSecurityScript,
      npmAuditExitCode: facts.npmAuditExitCode,
      vulnCounts: facts.metadata?.vulnerabilities,
      workflowCount: workflowsUsingSecurityAudit.length,
    },
    null,
    2
  )
);
