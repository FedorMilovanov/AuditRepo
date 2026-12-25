import { buildFilmView } from "@/lib/film-view";
for (const lvl of ["NONE","MAJOR","FULL"] as const) {
  const v = buildFilmView("the-truman-show", lvl);
  console.log(lvl, "scenes", v.scenes.length, "visible", v.scenes.filter(s=>s.visible).length, "lenses", v.lenses.length, "locked", v.locked.length, "sources", v.sources.length, "stills", v.scenes.filter(s=>s.stillSrc).length, "runtime", v.runtimeSeconds);
}
console.log(JSON.stringify(buildFilmView("the-truman-show","NONE").lenses.slice(0,2)).slice(0,500));
