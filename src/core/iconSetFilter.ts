/**
 * src/core/iconSetFilter.ts
 *
 * Per-workspace configuration reader for which icon sets are enabled.
 */

import * as vscode from 'vscode';

export const ALL_SETS = [
  'AntDesign',
  'Entypo',
  'EvilIcons',
  'Feather',
  'FontAwesome',
  'FontAwesome5',
  'Fontisto',
  'Foundation',
  'Ionicons',
  'MaterialCommunityIcons',
  'MaterialIcons',
  'Octicons',
  'SimpleLineIcons',
  'Zocial',
] as const;

export type IconSetName = (typeof ALL_SETS)[number];

export interface ExpoIconsConfig {
  enabledSets: string[];
  previewSize: number;
  showInlineDecoration: boolean;
  showGutterIcon: boolean;
  theme: 'auto' | 'light' | 'dark';
}

/**
 * Read the current workspace configuration for expo-icons.
 */
export function getExpoIconsConfig(): ExpoIconsConfig {
  const config = vscode.workspace.getConfiguration('expo-icons');

  const enabledSets = config.get<string[]>('enabledSets', [...ALL_SETS]);
  const previewSize = Math.max(12, Math.min(24, config.get<number>('previewSize', 16)));
  const showInlineDecoration = config.get<boolean>('showInlineDecoration', true);
  const showGutterIcon = config.get<boolean>('showGutterIcon', true);
  const theme = config.get<'auto' | 'light' | 'dark'>('theme', 'auto');

  return {
    enabledSets: enabledSets.filter((s) => (ALL_SETS as readonly string[]).includes(s)),
    previewSize,
    showInlineDecoration,
    showGutterIcon,
    theme,
  };
}

/**
 * Build a regex that matches JSX icon component tags for the enabled sets.
 * Captures: (1) set name, (2) icon name value
 */
export function buildIconTagRegex(enabledSets: string[]): RegExp {
  const setsPattern = enabledSets.map((s) => escapeRegex(s)).join('|');
  // Matches: <SetName ... name="iconName"  or  name='iconName'
  return new RegExp(
    `<(${setsPattern})[\\s\\S]*?name=["']([^"']+)["']`,
    'g'
  );
}

/**
 * Build a regex to detect if the cursor is inside a name= prop
 * on a supported icon component tag.
 *
 * Returns a regex with two capture groups: (1) set name, (2) partial icon name (may be empty)
 */
export function buildNamePropRegex(enabledSets: string[]): RegExp {
  const setsPattern = enabledSets.map((s) => escapeRegex(s)).join('|');
  return new RegExp(
    `<(${setsPattern})[^>]*?name=["']([^"']*)$`,
    's'
  );
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
