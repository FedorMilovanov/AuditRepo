/**
 * Prototype read-model: one film, one spoiler level → a view that contains
 * ONLY what that level may show. Hidden content is removed here, before any
 * component renders it, so the static HTML for a level never carries spoilers
 * of a higher level (view-source safe, not just visually hidden).
 */
import { filmPackages, getFilmPackageBySlug } from "@/data/film-registry";
import { projectFilmModules } from "@/lib/film-module-projection";
import type { FilmModule, FilmPackage, FilmModuleKind } from "@/lib/film-package";
import { SPOILER_LEVELS, canRevealSpoiler, spoilerLevelName, type SpoilerLevel } from "@/lib/spoilers";
import { formatTimecode } from "@/lib/timecode";
import { getProductionDossier } from "@/data/films/production-dossiers";

export const LENS_TITLES: Record<FilmModuleKind, string> = {
  story: "Сюжет",
  characters: "Персонажи",
  relationship: "Связи",
  "family-youth": "Семья и взросление",
  meaning: "Смысл",
  "teaching-signals": "Сигналы для учения",
  permission: "Разрешение нарратива",
  craft: "Ремесло",
  autopsy: "Вскрытие сцены",
  decision: "Решение",
  "moral-analysis": "Мораль",
  "biblical-synthesis": "Библейский синтез",
  "final-synthesis": "Итог",
  "sources-method": "Источники и метод",
};

export type SceneView = {
  id: string;
  index: number;
  start: number;
  end: number;
  startLabel: string;
  endLabel: string;
  spoiler: SpoilerLevel;
  visible: boolean;
  label?: string;
  summary?: string;
  stillSrc?: string;
};

export type LensView = {
  id: string;
  kind: FilmModuleKind;
  title: string;
  heading: string;
  eyebrow?: string;
  summary?: string;
  beats: { id: string; label: string; summary: string }[];
};

export type LockedLens = { kind: FilmModuleKind; title: string; spoiler: SpoilerLevel };

export type FilmView = {
  film: FilmPackage["film"];
  level: SpoilerLevel;
  levelName: string;
  levels: { level: SpoilerLevel; name: string }[];
  runtimeSeconds: number;
  edition: { identity?: string; runtime?: string };
  scenes: SceneView[];
  lenses: LensView[];
  locked: LockedLens[];
  hiddenScenes: number;
  sources: { label: string; kind: string; href?: string }[];
  method: { version: string; revision: string; analyzed: string; reviewed?: string };
};

// Stills are named after the timestamp they were taken at (e.g. truman-exit-5700.jpg).
const STILLS = [
  "truman-christof-monitor-4052", "truman-elevator-2110", "truman-exit-5700", "truman-ghost-913",
  "truman-kitchen-3240", "truman-kitchen-screen-3275", "truman-light-210", "truman-meryl-tools-3265",
  "truman-mococoa-3230", "truman-newspaper-1842", "truman-rain-750", "truman-reunion-3591",
  "truman-sail-139-5235", "truman-santa-maria-4981", "truman-school-3848", "truman-sylvia-1605",
  "truman-wall-stairs-5510",
];

function stillFor(start: number, end: number): string | undefined {
  let best: { name: string; dist: number } | undefined;
  for (const name of STILLS) {
    const t = Number(name.match(/-(\d+)(?:-\d+)?$/)?.[1]);
    if (!Number.isFinite(t)) continue;
    if (t >= start && t < end) return `/stills/${name}.jpg`;
    const dist = Math.min(Math.abs(t - start), Math.abs(t - end));
    if (!best || dist < best.dist) best = { name, dist };
  }
  return undefined;
}

export function listLevels(): SpoilerLevel[] {
  return [...SPOILER_LEVELS];
}

export function publishedFilmSlugs(): string[] {
  return filmPackages.filter((p) => p.film.status === "published").map((p) => p.film.slug);
}

export function buildFilmView(slug: string, level: SpoilerLevel): FilmView {
  const pkg = getFilmPackageBySlug(slug);
  if (!pkg) throw new Error(`unknown film ${slug}`);
  const { film } = pkg;
  const runtimeSeconds = pkg.ingest?.edition && "measuredRuntimeSeconds" in pkg.ingest.edition
    ? (pkg.ingest.edition as { measuredRuntimeSeconds: number }).measuredRuntimeSeconds
    : Math.max(...(pkg.scenes ?? []).map((s) => s.endTimestampSeconds));

  const scenes: SceneView[] = (pkg.scenes ?? []).map((s) => {
    const visible = canRevealSpoiler(level, s.spoilerLevel);
    const still = stillFor(s.startTimestampSeconds, s.endTimestampSeconds);
    return {
      id: s.id,
      index: s.sequenceIndex,
      start: s.startTimestampSeconds,
      end: s.endTimestampSeconds,
      startLabel: formatTimecode(s.startTimestampSeconds),
      endLabel: formatTimecode(s.endTimestampSeconds),
      spoiler: s.spoilerLevel,
      visible,
      label: visible ? s.shortLabel : undefined,
      summary: visible ? s.summary : undefined,
      stillSrc: visible ? still : undefined,
    };
  });

  const projected = projectFilmModules(pkg.modules, level);
  const visibleIds = new Set(projected.map((m) => m.id));
  const lenses: LensView[] = projected
    .filter((m) => m.kind !== "sources-method")
    .map((m: FilmModule) => ({
      id: m.id,
      kind: m.kind,
      title: LENS_TITLES[m.kind],
      heading: m.heading,
      eyebrow: m.eyebrow,
      summary: "summary" in m && typeof m.summary === "string" ? m.summary : undefined,
      beats: m.kind === "story"
        ? m.beats.map((b) => ({ id: b.id, label: b.label, summary: b.summary }))
        : [],
    }));

  const locked: LockedLens[] = pkg.modules
    .filter((m) => !visibleIds.has(m.id) && m.kind !== "sources-method")
    .map((m) => ({ kind: m.kind, title: LENS_TITLES[m.kind], spoiler: m.spoilerLevel }));

  const sourcesModule = pkg.modules.find((m) => m.kind === "sources-method");
  const sourcesProjected = projected.find((m) => m.kind === "sources-method");
  const sourceList = sourcesProjected && sourcesProjected.kind === "sources-method"
    ? sourcesProjected.sources
        .filter((s) => canRevealSpoiler(level, s.spoilerLevel ?? "FULL"))
        .map((s) => ({ label: s.label, kind: s.kind, href: s.href }))
    : [];
  const sm = sourcesModule && sourcesModule.kind === "sources-method" ? sourcesModule : undefined;

  void getProductionDossier;

  return {
    film,
    level,
    levelName: spoilerLevelName(level),
    levels: listLevels().map((l) => ({ level: l, name: spoilerLevelName(l) })),
    runtimeSeconds,
    edition: {
      identity: pkg.ingest?.edition && "editionIdentity" in pkg.ingest.edition ? pkg.ingest.edition.editionIdentity : undefined,
      runtime: film.runtime,
    },
    scenes,
    lenses,
    locked,
    hiddenScenes: scenes.filter((s) => !s.visible).length,
    sources: sourceList,
    method: {
      version: sm?.methodologyVersion ?? "—",
      revision: sm?.editorialRevision ?? "—",
      analyzed: sm?.analyzedEdition ?? "—",
      reviewed: sm?.lastReviewedAt,
    },
  };
}

export { filmPackages };
