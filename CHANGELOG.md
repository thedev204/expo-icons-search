# Changelog

All notable changes to **Expo Vector Icons** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] — 2025-03-18

### Added
- **Autocomplete** — icon name completions inside `name="..."` props on all 14 supported icon components, each with an embedded SVG preview and Unicode codepoint detail.
- **Hover previews** — hovering over an icon name shows a 48 × 48 glyph preview, icon metadata, a cross-set availability table, and a copy-ready JSX snippet.
- **Gutter icons** — a 16 px rendered glyph in the editor gutter for every line containing an icon component.
- **Inline pill decorations** — a 14 px icon rendered directly after the `name="..."` prop in the editor.
- **Command palette search** (`Ctrl+Shift+I` / `Cmd+Shift+I`) — fuzzy search across all enabled icon sets; inserts a JSX snippet with tab stops for `size` and `color`.
- **Auto-import** — the search command automatically adds or updates the `import { … } from '@expo/vector-icons'` statement when inserting an icon.
- **Theme-aware colours** — icon previews adapt to VS Code light / dark / high-contrast themes automatically, with an optional manual override.
- **Workspace configuration** — all features are configurable per-workspace via `expo-icons.*` settings.
- Support for all 14 `@expo/vector-icons` families: AntDesign, Entypo, EvilIcons, Feather, FontAwesome, FontAwesome5, Fontisto, Foundation, Ionicons, MaterialCommunityIcons, MaterialIcons, Octicons, SimpleLineIcons, Zocial.

[1.0.0]: https://github.com/thedev204/expo-icons-search/releases/tag/v1.0.0