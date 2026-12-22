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
export {
  placeAtlasLabelsSA,
  verifyLabelNoOverlap,
  filterLabelsForZoomWidth,
} from './cartoPflp.ts';
export type {
  ZoomBucket,
  CartoPlaceInput,
  CartoRouteInput,
  GreedyLabelSeed,
  PlacedCartoLabel,
  SaPflpOptions,
  SaPflpResult,
} from './cartoPflp.ts';
export {
  extractSvgPathBounds,
  clampCartoViewBox,
  resizePreservingCenter,
  evaluateStageFocusViewBox,
  computeStageFocusViewBox,
  formatPhysicalDistance,
} from './cartoCamera.ts';
export type {
  CoordinateSpaceSpec,
  ViewBoxTuple,
  BoundsTuple,
  SvgPathBoundsResult,
  StageFocusEvaluation,
} from './cartoCamera.ts';
export {
  computeGenealogyCameraTarget,
  rankSceneNodesByEvidence,
} from './genealogyCamera.ts';
export type { CameraTargetMode, CameraTargetResult, RankedSceneNode, SceneRankTier } from './genealogyCamera.ts';
