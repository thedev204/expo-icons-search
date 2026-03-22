<p align="center">
  <div align="center">
    <a href="https://marketplace.visualstudio.com/items?itemName=thedev204.expo-icons-search">
      <img src="https://img.shields.io/visual-studio-marketplace/v/thedev204.expo-icons-search?label=VS%20Code%20Marketplace&color=007ACC" alt="marketplace version" />
    </a>
    <a href="https://marketplace.visualstudio.com/items?itemName=thedev204.expo-icons-search">
      <img src="https://img.shields.io/visual-studio-marketplace/d/thedev204.expo-icons-search?colorB=007ec6" alt="marketplace downloads" />
    </a>
    <a href="./LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="license" />
    </a>
  </div>
  <div align="center">
    <a href="https://github.com/expo/vector-icons">
      <img src="https://img.shields.io/badge/%40expo%2Fvector--icons-compatible-000.svg?style=flat&logo=expo&labelColor=ffffff&logoColor=000" alt="expo/vector-icons" />
    </a>
    <a href="https://github.com/thedev204/expo-icons-search/issues">
      <img src="https://img.shields.io/github/issues/thedev204/expo-icons-search.svg" alt="github issues" />
    </a>
    <a href="https://semver.org/spec/v2.0.0.html">
      <img src="https://img.shields.io/badge/semver-2.0.0-e10079.svg" alt="semver" />
    </a>
  </div>
</p>

<br/>

<h1 align="center">Expo Icons Search 🎨</h1>

<p align="center">
  A rich VS Code extension for <a href="https://github.com/expo/vector-icons"><code>@expo/vector-icons</code></a> that brings autocomplete, hover previews, gutter icons, and a searchable command palette to your React Native / Expo projects.
</p>

---

<p align="center">
  <video src="./assets/demo_video.mp4" autoplay loop muted playsinline width="100%"></video>
</p>

---

## Features

### 1. Autocomplete QuickPick Panel

Triggered automatically when typing the opening quote (`"`) inside a `name="..."` prop on any supported icon component. This opens a native VS Code suggestion window that shows:
- The icon rendered as an inline preview next to its name
- Arrow key navigation to quickly scroll through options
- Press `Enter` to insert the selected icon name instantly

```tsx
// Type the opening quote to trigger the panel automatically:
<MaterialIcons name="|" />  // → panel drops down showing all MaterialIcons
```

![Autocomplete demo](./assets/preview_panel_demo.png)

*(Note: Standard IntelliSense completions are also available, and this extension merges seamlessly into them for those who prefer `Ctrl+Space`)*

### 2. Hover Preview

Hover over any icon name to see:
- **48 × 48** SVG rendering of the actual glyph
- Icon name, set name, and Unicode codepoint
- Table of all other sets that share this icon name
- Ready-to-copy JSX snippet

![Hover preview demo](./assets/hover_demo.png)

### 3. Gutter Icon & Inline Decorations

Every line containing an icon component gets:
- A **gutter icon** — the real glyph rendered at your configured size
- An **inline pill** — the glyph rendered at 14 px directly after `name="..."`

Both automatically adapt to your VS Code colour theme.

![Autocomplete demo](./assets/typing_demo.png)

### 4. Command Palette Search (`Ctrl+Shift+I` / `Cmd+Shift+I`)

Fuzzy-search across all 14 icon sets from the command palette. On selection:
- Inserts a full JSX snippet at cursor with tab stops for `size` and `color`
- **Automatically adds `import { … } from '@expo/vector-icons'`** (or extends an existing import)

```tsx
// Inserted snippet:
<MaterialIcons name="home" size={24} color="#000000" />
//                              ↑ tab stop 1     ↑ tab stop 2
```

### 5. Workspace Configuration

All settings live under `expo-icons.*` in your VS Code settings and work per-workspace.

---

## Supported Icon Sets

| Set | Import |
|---|---|
| AntDesign | `@expo/vector-icons/AntDesign` |
| Entypo | `@expo/vector-icons/Entypo` |
| EvilIcons | `@expo/vector-icons/EvilIcons` |
| Feather | `@expo/vector-icons/Feather` |
| FontAwesome | `@expo/vector-icons/FontAwesome` |
| FontAwesome5 | `@expo/vector-icons/FontAwesome5` |
| Fontisto | `@expo/vector-icons/Fontisto` |
| Foundation | `@expo/vector-icons/Foundation` |
| Ionicons | `@expo/vector-icons/Ionicons` |
| MaterialCommunityIcons | `@expo/vector-icons/MaterialCommunityIcons` |
| MaterialIcons | `@expo/vector-icons/MaterialIcons` |
| Octicons | `@expo/vector-icons/Octicons` |
| SimpleLineIcons | `@expo/vector-icons/SimpleLineIcons` |
| Zocial | `@expo/vector-icons/Zocial` |

---

## Configuration

| Setting | Type | Default | Description |
|---|---|---|---|
| `expo-icons.enabledSets` | `string[]` | all 14 | Which icon sets to load |
| `expo-icons.previewSize` | `number` | `16` | Gutter icon size in px (12–24) |
| `expo-icons.showInlineDecoration` | `boolean` | `true` | Toggle inline pill after `name="..."` |
| `expo-icons.showGutterIcon` | `boolean` | `true` | Toggle gutter icon |
| `expo-icons.theme` | `"auto"` \| `"light"` \| `"dark"` | `"auto"` | Icon colour override |

```json
// .vscode/settings.json
{
  "expo-icons.enabledSets": ["MaterialIcons", "Ionicons", "Feather"],
  "expo-icons.previewSize": 20,
  "expo-icons.theme": "auto"
}
```

---

## Requirements

- **VS Code** `^1.85.0`
- **Node.js** `18+` (for building from source only)

---

## Installation

**From the Marketplace** *(recommended)*:
Search for **"Expo Vector Icons"** in the VS Code Extensions panel, or install via:
```
ext install thedev204.expo-icons-search
```

**From source**:
```bash
git clone https://github.com/thedev204/expo-icons-search.git
cd expo-icons-search
npm install   # also generates icons-data.json
npm run build
```
Then press **F5** in VS Code to launch the Extension Development Host.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `icons-data.json not found` | Run `npm run build:icons` |
| Completions not appearing | Ensure file type is `js/ts/jsx/tsx` and cursor is inside `name="..."` |
| Hover shows code snippet only | Restart VS Code after first install |

---

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for the full release history.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before submitting a pull request.

- Report bugs via the [Issue Tracker](https://github.com/thedev204/expo-icons-search/issues)
- Review our [Code of Conduct](./CODE_OF_CONDUCT.md)
- Review our [Security Policy](./SECURITY.md)

## License

MIT — see [LICENSE](./LICENSE) for details.
