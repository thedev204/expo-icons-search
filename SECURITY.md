# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| 0.1.x   | ✅ Yes     |

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Instead, report them privately:

1. Email: open a [GitHub private vulnerability report](https://github.com/thedev204/expo-icons-search/security/advisories/new) on the repository.
2. Include as much detail as possible:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

You will receive a response within **72 hours**. If the vulnerability is confirmed, a fix will be released as soon as possible, and you will be credited in the release notes (unless you prefer to remain anonymous).

## Scope

This extension runs entirely locally inside VS Code and does not make any network requests. The main attack surface is:

- **Icon font files** bundled inside the `.vsix` — loaded from the extension's `out/assets/fonts/` directory
- **`icons-data.json`** — a static JSON file read at activation time
- **SVG rendering** — SVGs are rendered via data URIs using embedded font glyphs; no external resources are fetched

## Out of Scope

- Issues in `@expo/vector-icons` itself — report those to the [expo/vector-icons repository](https://github.com/expo/vector-icons)
- Issues in VS Code itself — report those to [microsoft/vscode](https://github.com/microsoft/vscode/security)
