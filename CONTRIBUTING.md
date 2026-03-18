# Contributing to Expo Vector Icons

Thank you for your interest in contributing! Any help — bug reports, feature suggestions, documentation improvements, or code — is warmly welcome.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)
- [Development Setup](#development-setup)
- [Submitting a Pull Request](#submitting-a-pull-request)
- [Commit Convention](#commit-convention)

---

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](./CODE_OF_CONDUCT.md). By participating you agree to abide by its terms.

---

## Reporting Bugs

1. Check the [existing issues](https://github.com/thedev204/expo-icons-search/issues) to avoid duplicates.
2. Open a new issue and include:
   - VS Code version
   - Extension version
   - Steps to reproduce
   - Expected vs. actual behaviour
   - Any relevant output from the **Expo Vector Icons** output channel (`View → Output → Expo Vector Icons`)

---

## Suggesting Features

Open an issue with the `enhancement` label. Describe the problem it solves, the proposed API / UX, and any alternatives you considered.

---

## Development Setup

```bash
# 1. Clone the repository
git clone https://github.com/thedev204/expo-icons-search.git
cd expo-icons-search

# 2. Install dependencies (also generates icons-data.json)
npm install

# 3. Build the extension bundle
npm run build

# 4. Open in VS Code and press F5 to launch the Extension Development Host
code .
```

### Useful scripts

| Script | Description |
|---|---|
| `npm run build` | Bundle the extension with esbuild |
| `npm run watch` | Rebuild on file changes |
| `npm run compile` | Type-check without emitting |
| `npm run build:icons` | Regenerate `icons-data.json` from `@expo/vector-icons` |
| `npm run lint` | Run ESLint |

---

## Submitting a Pull Request

1. Fork the repository and create a branch from `main`:
   ```bash
   git checkout -b feat/my-feature
   ```
2. Make your changes, add tests if applicable.
3. Ensure `npm run compile` and `npm run lint` pass with zero errors.
4. Push your branch and open a pull request against `main`.
5. Fill in the PR template — describe what changed and why.

---

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: correct a bug
docs: update documentation
refactor: restructure code without behaviour change
chore: maintenance / tooling
```
