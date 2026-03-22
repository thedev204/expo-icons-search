/**
 * src/core/iconData.ts
 *
 * Typed loader for icons-data.json.
 * Provides structured access to the merged icon glyph map.
 */

import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export interface IconEntry {
  /** The icon set name, e.g. "MaterialIcons" */
  set: string;
  /** Unicode codepoint as a number, e.g. 0xe000 */
  unicode: number;
  /** SVG path geometric data */
  path?: string;
  /** SVG viewBox */
  viewBox?: string;
}

/**
 * Map from icon name to all sets that define it.
 * e.g. { "home": [{ set: "Ionicons", unicode: 61536 }, ...] }
 */
export type IconMap = Record<string, IconEntry[]>;

/** Lazily-loaded singleton icon map */
let _iconMap: IconMap | null = null;

/**
 * Load the icon data from icons-data.json.
 * If not found, shows an actionable error message and returns null.
 */
export function loadIconData(outputChannel: vscode.OutputChannel): IconMap | null {
  if (_iconMap !== null) {
    return _iconMap;
  }

  // icons-data.json should be at the root of the extension
  const candidatePaths = [
    path.join(__dirname, '..', '..', 'icons-data.json'),
    path.join(__dirname, '..', 'icons-data.json'),
    path.join(__dirname, 'icons-data.json'),
  ];

  let dataPath: string | undefined;
  for (const candidate of candidatePaths) {
    if (fs.existsSync(candidate)) {
      dataPath = candidate;
      break;
    }
  }

  if (!dataPath) {
    outputChannel.appendLine(
      '[expo-icons] icons-data.json not found. Run "npm run build:icons" to generate it.'
    );
    void vscode.window.showErrorMessage(
      'Expo Vector Icons: icons-data.json not found.',
      'Run npm run build:icons'
    ).then((selection) => {
      if (selection === 'Run npm run build:icons') {
        void vscode.commands.executeCommand('workbench.action.terminal.new');
      }
    });
    return null;
  }

  try {
    const raw = fs.readFileSync(dataPath, 'utf-8');
    _iconMap = JSON.parse(raw) as IconMap;
    outputChannel.appendLine(
      `[expo-icons] Loaded ${Object.keys(_iconMap).length} unique icon names from ${dataPath}`
    );
    return _iconMap;
  } catch (err) {
    outputChannel.appendLine(`[expo-icons] Failed to parse icons-data.json: ${String(err)}`);
    void vscode.window.showErrorMessage(
      `Expo Vector Icons: Failed to parse icons-data.json — ${String(err)}`
    );
    return null;
  }
}

/**
 * Clear the cached icon map (called when config changes, for example).
 */
export function clearIconDataCache(): void {
  _iconMap = null;
}

/**
 * Get all icon entries that belong to a particular set.
 */
export function getIconsBySet(iconMap: IconMap, setName: string): Array<{ name: string; unicode: number }> {
  const result: Array<{ name: string; unicode: number }> = [];
  for (const [iconName, entries] of Object.entries(iconMap)) {
    for (const entry of entries) {
      if (entry.set === setName) {
        result.push({ name: iconName, unicode: entry.unicode });
      }
    }
  }
  return result;
}

/**
 * Get all icons for a given set of enabled set names.
 */
export function getIconsForEnabledSets(
  iconMap: IconMap,
  enabledSets: string[]
): Array<{ name: string; entry: IconEntry }> {
  const enabledSetNames = new Set(enabledSets);
  const result: Array<{ name: string; entry: IconEntry }> = [];
  for (const [iconName, entries] of Object.entries(iconMap)) {
    for (const entry of entries) {
      if (enabledSetNames.has(entry.set)) {
        result.push({ name: iconName, entry });
      }
    }
  }
  return result;
}

/**
 * Format a codepoint number as U+XXXX.
 */
export function formatCodepoint(unicode: number): string {
  return `U+${unicode.toString(16).toUpperCase().padStart(4, '0')}`;
}
