import fs from "node:fs";
for (const name of ["poet", "home"]) {
  const ev = JSON.parse(fs.readFileSync(`/tmp/lh/trace-${name}.json`, "utf8")).traceEvents;
  const chunks = ev.filter((e) => e.name === "ProfileChunk");
  const nodes = new Map();
  const self = new Map();
  let total = 0;
  for (const c of chunks) {
    const pr = c.args?.data?.cpuProfile;
    if (!pr) continue;
    for (const n of pr.nodes || []) nodes.set(n.id, n);
    const deltas = c.args.data.timeDeltas || [];
    (pr.samples || []).forEach((id, i) => {
      const n = nodes.get(id);
      if (!n) return;
      const cf = n.callFrame;
      if (!cf.url || !cf.url.includes("/assets/")) { /* keep all, filter later */ }
      const key = `${cf.functionName || "(anon)"} @ ${(cf.url || "").split("/").pop()}:${cf.lineNumber}`;
      const d = (deltas[i] || 0) / 1000;
      self.set(key, (self.get(key) || 0) + d);
      total += d;
    });
  }
  const top = [...self.entries()].filter(([k]) => !k.startsWith("(idle)") && !k.startsWith("(program)")).sort((a, b) => b[1] - a[1]).slice(0, 14);
  console.log("=====", name, "chunks", chunks.length, "sampledMs", Math.round(total));
  for (const [k, v] of top) console.log(String(Math.round(v)).padStart(5), "ms", k);
}
