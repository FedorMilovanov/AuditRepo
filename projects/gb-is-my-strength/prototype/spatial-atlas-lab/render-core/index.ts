/**
 * Public entry point for the portable SVG-first Genealogy Render Core.
 * Importable cleanly by GB TypeScript/Vite (TACTILE integration) or Node 22 (`--experimental-strip-types`).
 */
export type * from './types.ts';
export { LIGHT_THEME_TOKENS, DARK_THEME_TOKENS, getSceneThemeTokens, renderCrestGlyph } from './themeTokens.ts';
export {
  buildPublishableToV1Map,
  resolveBoundaryPersonId,
  normalizePublishableSceneData,
  getClusterFanSlice,
  getIndependentParentalEvidence,
} from './sceneAdapter.ts';
export {
  buildL0OverviewScene,
  buildTribes12Scene,
  buildFamilySpecimenScene,
  buildGospelsSyncScene,
  buildDualTreeScene,
  buildGenealogyScene,
  buildMinimapContent,
} from './sceneBuilder.ts';
export {
  renderSceneDefs,
  renderSceneEdge,
  renderSceneNode,
  renderSceneBodyMarkup,
  renderFullSvgDocument,
} from './svgRenderer.ts';
