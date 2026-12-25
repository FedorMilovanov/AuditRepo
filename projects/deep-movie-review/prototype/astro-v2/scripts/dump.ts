import { filmPackages } from "@/data/film-registry";
const f = filmPackages.find((p) => p.film.slug === "the-truman-show")!;
for (const s of f.scenes!) console.log(s.sequenceIndex, s.startTimestampSeconds, s.endTimestampSeconds, s.spoilerLevel, s.shortLabel, "|", s.summary.slice(0,120));
for (const m of f.modules as any[]) console.log("\n##", m.kind, m.id, m.spoilerLevel, "|", (m.title ?? "") , "|", (m.summary ?? m.lead ?? "").toString().slice(0, 200));
console.log(JSON.stringify(f.article).slice(0, 1500));
