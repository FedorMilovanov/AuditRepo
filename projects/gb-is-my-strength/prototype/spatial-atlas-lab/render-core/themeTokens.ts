/**
 * Light & dark editorial theme tokens and symbolic biblical crests (no fake portraits).
 * Pure data/string helpers — zero DOM or global state dependency.
 */
import type { SceneThemeTokens, ThemeMode } from './types.ts';

export const LIGHT_THEME_TOKENS: SceneThemeTokens = Object.freeze({
  mode: 'light',
  bgCanvas: '#f1e7cf',
  bgCanvasCenter: '#fbf6e9',
  bgPanel: '#f6eedb',
  bgCard: '#fffcf4',
  bgCardAlt: '#f4ead2',
  bgSubtle: '#ece0c5',
  ink: '#241b12',
  inkSoft: '#5e4c38',
  inkMuted: '#86735b',
  gold: '#9c7221',
  goldBright: '#d4a64a',
  goldSoft: '#f2e0b4',
  border: '#d8c59e',
  borderStrong: '#b99b62',
  accent: '#2c6b4f',
  priest: '#4f4a86',
  mt: '#3d588f',
  lk: '#276c7a',
  cain: '#9e4736',
  reviewed: '#2c6b4f',
  pending: '#9e6b27',
  heroTextOnGold: '#fffaf0',
  shadowColor: 'rgba(54, 38, 16, 0.14)',
});

export const DARK_THEME_TOKENS: SceneThemeTokens = Object.freeze({
  mode: 'dark',
  bgCanvas: '#14110d',
  bgCanvasCenter: '#1d1812',
  bgPanel: '#191510',
  bgCard: '#241e16',
  bgCardAlt: '#2d251b',
  bgSubtle: '#342a1e',
  ink: '#f3ead8',
  inkSoft: '#cbbda4',
  inkMuted: '#998971',
  gold: '#ddb45c',
  goldBright: '#f0cc79',
  goldSoft: '#3d3018',
  border: '#473b29',
  borderStrong: '#7a623b',
  accent: '#63b58e',
  priest: '#9992dc',
  mt: '#81a4ea',
  lk: '#67b8c7',
  cain: '#e07b67',
  reviewed: '#63b58e',
  pending: '#e0a958',
  heroTextOnGold: '#1a1308',
  shadowColor: 'rgba(0, 0, 0, 0.45)',
});

export function getSceneThemeTokens(mode: ThemeMode = 'light'): SceneThemeTokens {
  return mode === 'dark' ? DARK_THEME_TOKENS : LIGHT_THEME_TOKENS;
}

/**
 * Minimalist engraved-style vector crests (16x16 coordinate box, centered at 0,0)
 * representing biblical motifs without inventing fake human portraits.
 */
export function renderCrestGlyph(crest: string | undefined, color: string, fillSoft: string): string {
  switch (crest) {
    case 'tree': // Adam / Creation
      return `<circle cx="0" cy="0" r="13" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <path d="M0,7 L0,-4 M0,-1 C-4,-3 -5,-6 -2,-7 C0,-9 3,-8 4,-6 C6,-5 4,-1 0,-1 Z M-3,2 C-5,0 -6,-2 -4,-4 M3,1 C5,-1 6,-3 4,-5" fill="none" stroke="${color}" stroke-width="1.4" stroke-linecap="round"/>`;
    case 'ark': // Noah
      return `<circle cx="0" cy="0" r="13" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <path d="M-7,3 L7,3 L5,7 L-5,7 Z M-4,3 L-4,-2 L4,-2 L4,3 M-6,-2 L6,-2 L0,-6 Z" fill="none" stroke="${color}" stroke-width="1.3" stroke-linejoin="round"/>`;
    case 'star': // Abraham / Covenant promise
      return `<circle cx="0" cy="0" r="13" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <path d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2 Z" fill="none" stroke="${color}" stroke-width="1.3" stroke-linejoin="round"/>`;
    case 'ladder': // Jacob / Bethel
      return `<circle cx="0" cy="0" r="13" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <path d="M-4,-7 L-4,7 M4,-7 L4,7 M-4,-4 L4,-4 M-4,0 L4,0 M-4,4 L4,4" fill="none" stroke="${color}" stroke-width="1.35" stroke-linecap="round"/>`;
    case 'crown': // David / Judah / Solomon
      return `<circle cx="0" cy="0" r="13" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <path d="M-7,5 L-7,-3 L-3,1 L0,-5 L3,1 L7,-3 L7,5 Z" fill="none" stroke="${color}" stroke-width="1.35" stroke-linejoin="round"/>`;
    case 'cross': // Christ
      return `<circle cx="0" cy="0" r="14" fill="${fillSoft}" stroke="${color}" stroke-width="1.6"/>
        <path d="M0,-8 L0,8 M-5,-2 L5,-2" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
    case 'book': // Matthew
      return `<circle cx="0" cy="0" r="13" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <path d="M-7,-5 L0,-4 L7,-5 L7,5 L0,6 L-7,5 Z M0,-4 L0,6" fill="none" stroke="${color}" stroke-width="1.3" stroke-linejoin="round"/>`;
    case 'scroll': // Luke
      return `<circle cx="0" cy="0" r="13" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <path d="M-6,-5 L5,-5 C7,-5 7,-2 5,-2 L-5,-2 M-5,-2 L-5,5 L5,5 C7,5 7,2 5,2" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round"/>`;
    case 'grid': // 12 Tribes
      return `<circle cx="0" cy="0" r="13" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <path d="M-5,-5 L-2,-5 L-2,-2 L-5,-2 Z M2,-5 L5,-5 L5,-2 L2,-2 Z M-5,2 L-2,2 L-2,5 L-5,5 Z M2,2 L5,2 L5,5 L2,5 Z" fill="${color}"/>`;
    case 'priest': // Levites / Priests
      return `<circle cx="0" cy="0" r="13" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <path d="M0,-7 L5,-1 L0,7 L-5,-1 Z M-2,-1 L2,-1" fill="none" stroke="${color}" stroke-width="1.3" stroke-linejoin="round"/>`;
    case 'matriarch': // Matriarchs
      return `<circle cx="0" cy="0" r="12" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <circle cx="0" cy="-2" r="3.2" fill="none" stroke="${color}" stroke-width="1.3"/>
        <path d="M-5,7 C-5,3 5,3 5,7" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round"/>`;
    default: // Patriarch / generic
      return `<circle cx="0" cy="0" r="12" fill="${fillSoft}" stroke="${color}" stroke-width="1.2"/>
        <circle cx="0" cy="-2.2" r="3" fill="none" stroke="${color}" stroke-width="1.3"/>
        <path d="M-5.5,7 C-5.5,2.8 5.5,2.8 5.5,7" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round"/>`;
  }
}
