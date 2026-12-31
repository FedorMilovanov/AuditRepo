import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";

const repoDir = resolve(process.argv[2] || "/tmp/tlp-current");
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
const npmAudit = runCmd("npm", ["audit", "--audit-level=moderate", "--json"], true);
const auditJson = JSON.parse(npmAudit.stdout || "{}");

const lockedPins = {};
for (const [k, v] of Object.entries(lock.packages || {})) {
  if (k === "node_modules/vite" || k === "node_modules/semver") {
    lockedPins[k] = { version: v.version, dev: Boolean(v.dev) };
  }
}

const facts = {
  repo: "FedorMilovanov/TheLegendaryPoet",
  headSha,
  auditedAtUtc: new Date().toISOString(),
  hasNpmAuditScript: Object.values(pkg.scripts || {}).some((s) => /npm audit/.test(String(s))),
  viteDevDependency: pkg.devDependencies?.vite || null,
  lockedPins,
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

writeFileSync(join(outDir, "wave19-tlp-facts.json"), JSON.stringify(facts, null, 2) + "\n");
console.log(
  JSON.stringify(
    {
      headSha,
      viteDevDependency: facts.viteDevDependency,
      lockedPins,
      npmAuditExitCode: facts.npmAuditExitCode,
      vulnCounts: facts.metadata?.vulnerabilities,
    },
    null,
    2
  )
);
