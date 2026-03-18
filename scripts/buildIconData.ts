#!/usr/bin/env ts-node
/**
 * scripts/buildIconData.ts
 *
 * Reads the glyphMap JSON files from @expo/vector-icons and merges them into
 * a single icons-data.json at the repo root.
 *
 * Run standalone: npx ts-node scripts/buildIconData.ts
 */

import * as fs from 'fs';
import * as path from 'path';

interface IconEntry {
  set: string;
  unicode: number;
}

type IconMap = Record<string, IconEntry[]>;

// Glyph map JSON files are inside:
// node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/
const GLYPHMAPS_DIR = path.resolve(
  'node_modules',
  '@expo',
  'vector-icons',
  'build',
  'vendor',
  'react-native-vector-icons',
  'glyphmaps'
);

const ICON_SETS: Array<{ name: string; glyphMapFile: string }> = [
  { name: 'AntDesign', glyphMapFile: 'AntDesign.json' },
  { name: 'Entypo', glyphMapFile: 'Entypo.json' },
  { name: 'EvilIcons', glyphMapFile: 'EvilIcons.json' },
  { name: 'Feather', glyphMapFile: 'Feather.json' },
  { name: 'FontAwesome', glyphMapFile: 'FontAwesome.json' },
  { name: 'FontAwesome5', glyphMapFile: 'FontAwesome5Free.json' },
  { name: 'Fontisto', glyphMapFile: 'Fontisto.json' },
  { name: 'Foundation', glyphMapFile: 'Foundation.json' },
  { name: 'Ionicons', glyphMapFile: 'Ionicons.json' },
  { name: 'MaterialCommunityIcons', glyphMapFile: 'MaterialCommunityIcons.json' },
  { name: 'MaterialIcons', glyphMapFile: 'MaterialIcons.json' },
  { name: 'Octicons', glyphMapFile: 'Octicons.json' },
  { name: 'SimpleLineIcons', glyphMapFile: 'SimpleLineIcons.json' },
  { name: 'Zocial', glyphMapFile: 'Zocial.json' },
];

function ensureNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = parseInt(value, value.startsWith('0x') || value.startsWith('0X') ? 16 : 10);
    return isNaN(parsed) ? null : parsed;
  }
  return null;
}

async function main(): Promise<void> {
  console.log('Building icons-data.json...\n');

  // Check glyphmaps dir exists
  if (!fs.existsSync(GLYPHMAPS_DIR)) {
    console.error(`\nError: Glyphmaps directory not found:\n  ${GLYPHMAPS_DIR}`);
    console.error('\nMake sure @expo/vector-icons is installed:');
    console.error('  npm install');
    process.exit(1);
  }

  const merged: IconMap = {};
  const perSetCount: Record<string, number> = {};
  let totalEntries = 0;
  let duplicateCount = 0;
  const failedSets: string[] = [];

  for (const { name, glyphMapFile } of ICON_SETS) {
    const jsonPath = path.join(GLYPHMAPS_DIR, glyphMapFile);

    if (!fs.existsSync(jsonPath)) {
      console.warn(`  ✗ ${name}: file not found at ${jsonPath}`);
      failedSets.push(name);
      continue;
    }

    let glyphMap: Record<string, unknown>;
    try {
      const raw = fs.readFileSync(jsonPath, 'utf-8');
      glyphMap = JSON.parse(raw) as Record<string, unknown>;
    } catch (err) {
      console.warn(`  ✗ ${name}: JSON parse error — ${String(err)}`);
      failedSets.push(name);
      continue;
    }

    const entries = Object.entries(glyphMap);
    let setCount = 0;

    for (const [iconName, codepoint] of entries) {
      const unicode = ensureNumber(codepoint);
      if (unicode === null) {
        continue;
      }

      if (!merged[iconName]) {
        merged[iconName] = [];
      } else {
        duplicateCount++;
      }
      merged[iconName].push({ set: name, unicode });
      setCount++;
    }

    perSetCount[name] = setCount;
    totalEntries += setCount;
    console.log(`  ✓ ${name}: ${setCount} icons`);
  }

  const outputPath = path.resolve('icons-data.json');
  fs.writeFileSync(outputPath, JSON.stringify(merged, null, 2), 'utf-8');

  console.log('\n=== Summary ===');
  console.log(`Total entries processed    : ${totalEntries}`);
  console.log(`Unique icon names          : ${Object.keys(merged).length}`);
  console.log(`Duplicate names (cross-set): ${duplicateCount}`);
  console.log(`Failed sets                : ${failedSets.length > 0 ? failedSets.join(', ') : 'none'}`);
  console.log(`Output written to          : ${outputPath}`);

  console.log('\nPer-set counts:');
  for (const [setName, count] of Object.entries(perSetCount)) {
    console.log(`  ${setName.padEnd(28)} ${count}`);
  }

  if (failedSets.length > 0) {
    console.warn('\n⚠ Some sets failed. Make sure @expo/vector-icons is installed:');
    console.warn('  npm install');
    process.exit(1);
  }
}

main().catch((err: unknown) => {
  console.error('buildIconData failed:', err);
  process.exit(1);
});
