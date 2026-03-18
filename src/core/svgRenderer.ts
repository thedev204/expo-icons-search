/**
 * src/core/svgRenderer.ts
 *
 * Renders icon glyphs as SVG data URIs by embedding the icon font via @font-face.
 * Handles missing fonts gracefully with a fallback "?" SVG.
 */

import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import * as vscode from 'vscode';

/** Map from set name → base64-encoded font data */
const fontCache = new Map<string, string | null>();

/** Map from set name → ttf filename */
const FONT_FILES: Record<string, string> = {
  AntDesign: 'AntDesign.ttf',
  Entypo: 'Entypo.ttf',
  EvilIcons: 'EvilIcons.ttf',
  Feather: 'Feather.ttf',
  FontAwesome: 'FontAwesome.ttf',
  FontAwesome5: 'FontAwesome5_Regular.ttf',
  Fontisto: 'Fontisto.ttf',
  Foundation: 'Foundation.ttf',
  Ionicons: 'Ionicons.ttf',
  MaterialCommunityIcons: 'MaterialCommunityIcons.ttf',
  MaterialIcons: 'MaterialIcons.ttf',
  Octicons: 'Octicons.ttf',
  SimpleLineIcons: 'SimpleLineIcons.ttf',
  Zocial: 'Zocial.ttf',
};

/** Resolve the fonts directory relative to the extension's out/ directory */
function getFontsDir(): string {
  return path.join(__dirname, '..', 'assets', 'fonts');
}

/**
 * Load and cache the base64-encoded font for a given set.
 * Returns null if missing (and logs a warning).
 */
function loadFont(setName: string, outputChannel?: vscode.OutputChannel): string | null {
  if (fontCache.has(setName)) {
    return fontCache.get(setName) ?? null;
  }

  const fontFile = FONT_FILES[setName];
  if (!fontFile) {
    outputChannel?.appendLine(`[expo-icons] No font mapping for set: ${setName}`);
    fontCache.set(setName, null);
    return null;
  }

  const fontPath = path.join(getFontsDir(), fontFile);

  if (!fs.existsSync(fontPath)) {
    outputChannel?.appendLine(
      `[expo-icons] Font file not found: ${fontPath}. ` +
      `Run the extension build to copy fonts. Falling back to placeholder SVG.`
    );
    fontCache.set(setName, null);
    return null;
  }

  try {
    const fontData = fs.readFileSync(fontPath);
    const b64 = fontData.toString('base64');
    fontCache.set(setName, b64);
    return b64;
  } catch (err) {
    outputChannel?.appendLine(`[expo-icons] Failed to read font ${fontPath}: ${String(err)}`);
    fontCache.set(setName, null);
    return null;
  }
}

/** Clear the font cache (e.g. on theme change) */
export function clearFontCache(): void {
  fontCache.clear();
}

/** Cache of (set:unicode:size:color) → temp SVG file absolute path */
const svgFileCache = new Map<string, string>();

/**
 * Render an icon to a temp SVG file and return its absolute path.
 * VS Code hover MarkdownStrings require file-based URIs; data: URIs are blocked by CSP.
 */
export function renderIconSvgToFile(
  setName: string,
  unicode: number,
  size: number,
  color: string,
  outputChannel?: vscode.OutputChannel
): string {
  const cacheKey = `${setName}:${unicode}:${size}:${color}`;
  const cached = svgFileCache.get(cacheKey);
  if (cached && fs.existsSync(cached)) {
    return cached;
  }

  const svgDataUri = renderIconSvg(setName, unicode, size, color, outputChannel);
  // Strip the data:image/svg+xml, prefix and decode
  const encoded = svgDataUri.replace(/^data:image\/svg\+xml,/, '');
  const svgContent = decodeURIComponent(encoded);

  const tmpDir = path.join(os.tmpdir(), 'expo-icon-search');
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }

  const safeName = `${setName}_${unicode}_${size}_${color.replace('#', '')}.svg`;
  const filePath = path.join(tmpDir, safeName);
  fs.writeFileSync(filePath, svgContent, 'utf-8');
  svgFileCache.set(cacheKey, filePath);
  return filePath;
}

/** Clear the SVG file cache */
export function clearSvgFileCache(): void {
  svgFileCache.clear();
}

/** Generate a fallback "?" SVG data URI for when no font is available */
function fallbackSvg(size: number, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${Math.floor(size / 4)}" fill="none" stroke="${color}" stroke-width="1.5"/>
  <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle"
        font-family="monospace" font-size="${Math.floor(size * 0.6)}px" fill="${color}">?</text>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Render an icon as an SVG data URI.
 *
 * @param setName   - Icon set name (e.g. "MaterialIcons")
 * @param unicode   - Unicode codepoint as a number (e.g. 0xe000)
 * @param size      - Pixel size for width/height
 * @param color     - Hex color string (e.g. "#c0c0c0")
 * @param outputChannel - Optional VS Code output channel for warnings
 * @returns Percent-encoded data:image/svg+xml URI
 */
export function renderIconSvg(
  setName: string,
  unicode: number,
  size: number,
  color: string,
  outputChannel?: vscode.OutputChannel
): string {
  const fontB64 = loadFont(setName, outputChannel);
  const fontFile = FONT_FILES[setName] ?? `${setName}.ttf`;
  const char = String.fromCodePoint(unicode);

  if (!fontB64) {
    return fallbackSvg(size, color);
  }

  const fontFamilyName = setName;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <style>
      @font-face {
        font-family: '${fontFamilyName}';
        src: url('data:font/truetype;base64,${fontB64}') format('truetype');
        font-weight: normal;
        font-style: normal;
      }
    </style>
  </defs>
  <text
    x="50%"
    y="50%"
    dominant-baseline="central"
    text-anchor="middle"
    font-family="${fontFamilyName}"
    font-size="${Math.floor(size * 0.8)}px"
    fill="${color}">${char}</text>
</svg>`;

  void fontFile; // suppress unused warning — fontFile is used indirectly via fontB64 lookup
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
