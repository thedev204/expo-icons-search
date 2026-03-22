/**
 * src/core/svgRenderer.ts
 *
 * Renders icon glyphs as SVG data URIs by embedding the icon font via @font-face.
 * Handles missing fonts gracefully with a fallback "?" SVG.
 */

import * as vscode from 'vscode';

/**
 * Generate a fallback "?" SVG data URI for when no path is available
 */
function fallbackSvg(size: number, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${Math.floor(size / 4)}" fill="none" stroke="${color}" stroke-width="1.5"/>
  <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle"
        font-family="monospace" font-size="${Math.floor(size * 0.6)}px" fill="${color}">?</text>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Render an icon as an SVG data URI using geometric paths.
 * By avoiding fonts and @font-face, we completely bypass VS Code CSP blocks.
 *
 * @param pathData  - SVG path data string (e.g. "M10 10 L20 20...")
 * @param viewBox   - SVG viewBox (e.g. "0 -128 1024 1024")
 * @param size      - Pixel size for width/height
 * @param color     - Hex color string (e.g. "#c0c0c0")
 * @returns Percent-encoded data:image/svg+xml URI
 */
export function renderIconSvg(
  pathData: string | undefined,
  viewBox: string | undefined,
  size: number,
  color: string
): string {
  if (!pathData) {
    return fallbackSvg(size, color);
  }

  const vBox = viewBox || "0 -128 1024 1024";
  const parts = vBox.split(' ').map(Number);
  const minY = parts[1] !== undefined && !isNaN(parts[1]) ? parts[1] : -128;
  const height = parts[3] !== undefined && !isNaN(parts[3]) ? parts[3] : 1024;
  
  // Flip the TTF (Y-up) coordinate system to the SVG (Y-down) coordinate system
  const ty = (2 * minY) + height;

  // Cleanup whitespace and newlines that can break URI parsers due to length
  const cleanPathData = (pathData || '').replace(/\s+/g, ' ').trim();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${vBox}">
  <g transform="translate(0, ${ty}) scale(1, -1)">
    <path d="${cleanPathData}" fill="${color}" />
  </g>
</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Determine the icon color to use based on VS Code theme kind and user config.
 */
export function getThemeColor(
  themeOverride: 'auto' | 'light' | 'dark',
  activeThemeKind?: vscode.ColorThemeKind
): string {
  if (themeOverride === 'light') {
    return '#555555';
  }
  if (themeOverride === 'dark') {
    return '#c0c0c0';
  }
  // auto
  const kind = activeThemeKind ?? vscode.window.activeColorTheme.kind;
  if (
    kind === vscode.ColorThemeKind.Dark ||
    kind === vscode.ColorThemeKind.HighContrast
  ) {
    return '#c0c0c0';
  }
  return '#555555';
}
