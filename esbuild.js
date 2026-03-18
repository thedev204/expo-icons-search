// @ts-check
'use strict';

const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const isWatch = process.argv.includes('--watch');
const isMinify = process.argv.includes('--minify');

/** Font files to copy: source filename → destination filename */
const FONT_MAP = [
  { src: 'AntDesign.ttf', dest: 'AntDesign.ttf' },
  { src: 'Entypo.ttf', dest: 'Entypo.ttf' },
  { src: 'EvilIcons.ttf', dest: 'EvilIcons.ttf' },
  { src: 'Feather.ttf', dest: 'Feather.ttf' },
  { src: 'FontAwesome.ttf', dest: 'FontAwesome.ttf' },
  { src: 'FontAwesome5_Regular.ttf', dest: 'FontAwesome5_Regular.ttf' },
  { src: 'FontAwesome5_Solid.ttf', dest: 'FontAwesome5_Solid.ttf' },
  { src: 'FontAwesome5_Brands.ttf', dest: 'FontAwesome5_Brands.ttf' },
  { src: 'Fontisto.ttf', dest: 'Fontisto.ttf' },
  { src: 'Foundation.ttf', dest: 'Foundation.ttf' },
  { src: 'Ionicons.ttf', dest: 'Ionicons.ttf' },
  { src: 'MaterialCommunityIcons.ttf', dest: 'MaterialCommunityIcons.ttf' },
  { src: 'MaterialIcons.ttf', dest: 'MaterialIcons.ttf' },
  { src: 'Octicons.ttf', dest: 'Octicons.ttf' },
  { src: 'SimpleLineIcons.ttf', dest: 'SimpleLineIcons.ttf' },
  { src: 'Zocial.ttf', dest: 'Zocial.ttf' },
];

const VECTOR_ICONS_FONTS_DIR = path.join(
  __dirname,
  'node_modules',
  '@expo',
  'vector-icons',
  'build',
  'vendor',
  'react-native-vector-icons',
  'Fonts'
);

/** Copies font files from node_modules to out/assets/fonts */
async function copyFonts() {
  const fontsDir = path.join(__dirname, 'out', 'assets', 'fonts');
  fs.mkdirSync(fontsDir, { recursive: true });

  let copied = 0;
  let missing = 0;

  for (const { src, dest } of FONT_MAP) {
    const srcPath = path.join(VECTOR_ICONS_FONTS_DIR, src);
    const destPath = path.join(fontsDir, dest);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, destPath);
      copied++;
    } else {
      console.warn(`[esbuild] Warning: font not found: ${srcPath}`);
      missing++;
    }
  }

  console.log(`[esbuild] Fonts copied: ${copied}, missing: ${missing}`);
}

/** Main build function */
async function build() {
  /** @type {import('esbuild').BuildOptions} */
  const options = {
    entryPoints: ['src/extension.ts'],
    bundle: true,
    outfile: 'out/extension.js',
    external: ['vscode'],
    format: 'cjs',
    platform: 'node',
    target: 'node18',
    sourcemap: !isMinify,
    minify: isMinify,
    treeShaking: true,
    logLevel: 'info',
  };

  if (isWatch) {
    const ctx = await esbuild.context(options);
    await ctx.watch();
    console.log('[esbuild] Watching for changes...');
  } else {
    await esbuild.build(options);
    await copyFonts();
    console.log('[esbuild] Build complete.');
  }
}

module.exports = { copyFonts };

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
