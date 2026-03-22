import os
import json
import base64
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

FONTS_DIR = os.path.join("node_modules", "@expo", "vector-icons", "build", "vendor", "react-native-vector-icons", "Fonts")
OUT_FILE = "icons-paths.json"

FONT_FILES = {
  'AntDesign': 'AntDesign.ttf',
  'Entypo': 'Entypo.ttf',
  'EvilIcons': 'EvilIcons.ttf',
  'Feather': 'Feather.ttf',
  'FontAwesome': 'FontAwesome.ttf',
  'FontAwesome5': 'FontAwesome5_Regular.ttf', # We might need Solid/Brands too
  'Fontisto': 'Fontisto.ttf',
  'Foundation': 'Foundation.ttf',
  'Ionicons': 'Ionicons.ttf',
  'MaterialCommunityIcons': 'MaterialCommunityIcons.ttf',
  'MaterialIcons': 'MaterialIcons.ttf',
  'Octicons': 'Octicons.ttf',
  'SimpleLineIcons': 'SimpleLineIcons.ttf',
  'Zocial': 'Zocial.ttf',
}

def extract_paths():
    results = {}
    for set_name, font_file in FONT_FILES.items():
        font_path = os.path.join(FONTS_DIR, font_file)
        if not os.path.exists(font_path):
            print(f"Skipping {set_name}, file not found")
            continue
            
        print(f"Processing {set_name}...")
        font = TTFont(font_path)
        glyph_set = font.getGlyphSet()
        cmap = font.getBestCmap()
        
        # Get ascender/descender to calculate viewbox
        hhea = font['hhea']
        ascender = hhea.ascender
        descender = hhea.descender
        height = ascender - descender
        
        set_data = {
            "viewBox": f"0 {descender} {height} {height}",
            "paths": {}
        }
        
        for codepoint, glyph_name in cmap.items():
            if glyph_name not in glyph_set:
                continue
            
            try:
                glyph = glyph_set[glyph_name]
                pen = SVGPathPen(glyph_set)
                glyph.draw(pen)
                path_data = pen.getCommands()
                
                if path_data:
                    # Save by codepoint string (e.g. "61697")
                    set_data["paths"][str(codepoint)] = path_data
            except Exception as e:
                pass
                
        results[set_name] = set_data
        
    with open(OUT_FILE, 'w') as f:
        json.dump(results, f)
        
    print("Done extracting paths!")

if __name__ == "__main__":
    extract_paths()
