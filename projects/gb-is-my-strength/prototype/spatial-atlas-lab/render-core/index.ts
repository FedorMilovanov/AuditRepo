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
  beginCameraAnimation,
  stepCameraAnimation,
  retargetCameraAnimationOnResize,
  isWorldPointVisible,
  createInitialPhotoTriggerState,
  advancePhotoTriggerState,
} from './cartoCamera.ts';
export type {
  CoordinateSpaceSpec,
  ViewBoxTuple,
  BoundsTuple,
  SvgPathBoundsResult,
  StageFocusEvaluation,
  ContainerRect,
  CameraAnimationState,
  PhotoLoadStatus,
  PhotoTriggerState,
  PhotoTriggerEvent,
} from './cartoCamera.ts';
export {
  measureLegacyProfileSquash,
  buildAdaptiveTerrainProfile,
  renderAdaptiveTerrainProfileSvg,
} from './profileSvg.ts';
export type {
  TerrainSample,
  AdaptiveProfileOptions,
  AdaptiveProfileTick,
  AdaptiveProfilePoint,
  AdaptiveProfileLayout,
} from './profileSvg.ts';
export {
  computeGenealogyCameraTarget,
  rankSceneNodesByEvidence,
  findRelativeStopIndex,
} from './genealogyCamera.ts';
export type {
  CameraTargetMode,
  CameraTargetResult,
  RankedSceneNode,
  SceneRankTier,
  KinshipRelationLite,
} from './genealogyCamera.ts';
