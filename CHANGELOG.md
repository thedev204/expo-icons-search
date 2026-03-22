# Changelog

All notable changes to **Expo Vector Icons** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.1.2] — 2026-03-22

### Fixed
- **FontAwesome5 Autocomplete Bug** — Fixed an issue where FontAwesome5 icons were rendering as `?` in the Autocomplete/QuickPick panels. This was resolved by minifying the raw SVG paths extracted from the font library, which were previously so heavily padded with zeroes that they exceeded the VS Code UI internal limits for `data:` URIs!

---

## [1.1.1] — 2026-03-22

### Fixed
- **Global Search UI** — Upgraded the global search command (`Ctrl+Shift+I`) to display actual inline SVG icon previews in the dropdown instead of a generic color palette symbol. It now natively matches the Autocomplete UI!

---

## [1.1.0] — 2026-03-22

### Added
- **Autocomplete QuickPick Panel** — Typing `name="` now automatically triggers a native suggestion panel directly above the editor. The panel features an inline SVG preview of the icon next to its name, allowing you to use your arrow keys to quickly visualize and select the best icon. Pressing `Enter` automatically inserts it!

### Fixed
- **Resolved the "?" Icon Previews** — Refactored the internal rendering engine to extract geometric `svg` paths directly from the TTF fonts during build-time. This entirely bypasses VS Code's Content Security Policy blocks and resolves the issue where icon previews were rendering as `?` in completion suggestions.

---

## [1.0.1] — 2026-03-18
- **Autocomplete** — icon name completions inside `name="..."` props on all 14 supported icon components, each with an embedded SVG preview and Unicode codepoint detail.
- **Hover previews** — hovering over an icon name shows a 48 × 48 glyph preview, icon metadata, a cross-set availability table, and a copy-ready JSX snippet.
- **Gutter icons** — a 16 px rendered glyph in the editor gutter for every line containing an icon component.
- **Inline pill decorations** — a 14 px icon rendered directly after the `name="..."` prop in the editor.
- **Command palette search** (`Ctrl+Shift+I` / `Cmd+Shift+I`) — fuzzy search across all enabled icon sets; inserts a JSX snippet with tab stops for `size` and `color`.
- **Auto-import** — the search command automatically adds or updates the `import { … } from '@expo/vector-icons'` statement when inserting an icon.
- **Theme-aware colours** — icon previews adapt to VS Code light / dark / high-contrast themes automatically, with an optional manual override.
- **Workspace configuration** — all features are configurable per-workspace via `expo-icons.*` settings.
- Support for all 14 `@expo/vector-icons` families: AntDesign, Entypo, EvilIcons, Feather, FontAwesome, FontAwesome5, Fontisto, Foundation, Ionicons, MaterialCommunityIcons, MaterialIcons, Octicons, SimpleLineIcons, Zocial.

[1.1.2]: https://github.com/thedev204/expo-icons-search/releases/tag/v1.1.2
[1.1.1]: https://github.com/thedev204/expo-icons-search/releases/tag/v1.1.1
[1.1.0]: https://github.com/thedev204/expo-icons-search/releases/tag/v1.1.0
[1.0.1]: https://github.com/thedev204/expo-icons-search/releases/tag/v1.0.1