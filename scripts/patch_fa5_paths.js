const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');

const fontsDir = path.join(__dirname, '..', 'node_modules', '@expo', 'vector-icons', 'build', 'vendor', 'react-native-vector-icons', 'Fonts');

const fa5Fonts = [
  'FontAwesome5_Regular.ttf',
  'FontAwesome5_Solid.ttf',
  'FontAwesome5_Brands.ttf'
];

async function patch() {
  const dataPath = path.join(__dirname, '..', 'icons-data.json');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const loadedFonts = fa5Fonts.map(f => {
    const p = path.join(fontsDir, f);
    return { name: f, font: opentype.loadSync(p) };
  });

  let patched = 0;
  let total = 0;

  for (const iconName in data) {
    for (const entry of data[iconName]) {
      if (entry.set === 'FontAwesome5') {
        total++;
        if (true) { // overwrite all FA5 entries to guarantee consistency
          // Find the glyph in one of the fonts
          const char = String.fromCodePoint(entry.unicode);
          let foundPath = null;
          let foundViewBox = null;

          for (const { font } of loadedFonts) {
            const glyphIndex = font.charToGlyphIndex(char);
            if (glyphIndex > 0) {
              const glyph = font.glyphs.get(glyphIndex);
              const pathData = glyph.path.toPathData(2);
              
              if (pathData && pathData.length > 0) {
                // Determine viewBox
                // opentype.js uses ascender and descender
                const ascender = font.ascender || font.tables.os2.sTypoAscender;
                const descender = font.descender || font.tables.os2.sTypoDescender;
                const height = ascender - descender;
                foundViewBox = `0 ${descender} ${font.unitsPerEm} ${height}`;
                
                // Opentype generates compact paths unlike the python xml one.
                foundPath = pathData.replace(/\s+/g, ' ').trim();
                break;
              }
            }
          }

          if (foundPath) {
            entry.path = foundPath;
            entry.viewBox = foundViewBox;
            patched++;
          }
        }
      }
    }
  }

  console.log(`Patched ${patched} out of ${total} FA5 icons.`);
  fs.writeFileSync(dataPath, JSON.stringify(data));
}

patch().catch(console.error);
