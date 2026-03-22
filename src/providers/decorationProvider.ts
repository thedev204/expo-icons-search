/**
 * src/providers/decorationProvider.ts
 *
 * Gutter icon + inline pill decoration provider for icon JSX components.
 * Debounced 300ms, caches DecorationTypes per (set, iconName, themeKind).
 */

import * as vscode from 'vscode';
import { IconMap } from '../core/iconData';
import { renderIconSvg, getThemeColor } from '../core/svgRenderer';
import { getExpoIconsConfig, buildIconTagRegex } from '../core/iconSetFilter';

/** Per-icon decoration types (one per unique icon render) */

const iconDecorationCache = new Map<string, vscode.TextEditorDecorationType>();

function getIconDecorationType(
  set: string,
  unicode: number,
  pathData: string | undefined,
  viewBox: string | undefined,
  size: number,
  color: string,
  mode: 'gutter' | 'inline'
): vscode.TextEditorDecorationType {
  const key = `${set}:${unicode}:${size}:${color}:${mode}`;
  const existing = iconDecorationCache.get(key);
  if (existing) {
    return existing;
  }

  const svgUri = renderIconSvg(pathData, viewBox, mode === 'gutter' ? size : 14, color);

  let decorationType: vscode.TextEditorDecorationType;

  if (mode === 'gutter') {
    decorationType = vscode.window.createTextEditorDecorationType({
      gutterIconPath: vscode.Uri.parse(svgUri),
      gutterIconSize: 'contain',
    });
  } else {
    decorationType = vscode.window.createTextEditorDecorationType({
      after: {
        contentIconPath: vscode.Uri.parse(svgUri),
        margin: '0 0 0 6px',
        width: '14px',
        height: '14px',
      },
    });
  }

  iconDecorationCache.set(key, decorationType);
  return decorationType;
}

export function clearIconDecorationCache(): void {
  for (const dtype of iconDecorationCache.values()) {
    dtype.dispose();
  }
  iconDecorationCache.clear();
}

/** Debounce helper */
function debounce<T extends (...args: Parameters<T>) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return ((...args: Parameters<T>) => {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

export class DecorationProvider implements vscode.Disposable {
  private readonly _disposables: vscode.Disposable[] = [];
  private _iconMap: IconMap;
  private _outputChannel: vscode.OutputChannel;

  // Per-editor active decoration types (to clear before re-applying)
  private _editorDecorations = new Map<
    string,
    Array<{ type: vscode.TextEditorDecorationType; ranges: vscode.DecorationOptions[] }>
  >();

  constructor(iconMap: IconMap, outputChannel: vscode.OutputChannel) {
    this._iconMap = iconMap;
    this._outputChannel = outputChannel;
  }

  private readonly _debouncedUpdate = debounce(
    (editor: vscode.TextEditor) => this._updateDecorations(editor),
    300
  );

  activate(): void {
    // Update on active editor change
    this._disposables.push(
      vscode.window.onDidChangeActiveTextEditor((editor) => {
        if (editor) {
          this._debouncedUpdate(editor);
        }
      })
    );

    // Update on document change
    this._disposables.push(
      vscode.workspace.onDidChangeTextDocument((event) => {
        const editor = vscode.window.activeTextEditor;
        if (editor && editor.document === event.document) {
          this._debouncedUpdate(editor);
        }
      })
    );

    // Clear cache and re-render on theme change
    this._disposables.push(
      vscode.window.onDidChangeActiveColorTheme(() => {
        clearIconDecorationCache();
        const editor = vscode.window.activeTextEditor;
        if (editor) {
          this._debouncedUpdate(editor);
        }
      })
    );

    // Initial update
    if (vscode.window.activeTextEditor) {
      this._debouncedUpdate(vscode.window.activeTextEditor);
    }
  }

  private _clearEditorDecorations(editor: vscode.TextEditor): void {
    const key = editor.document.uri.toString();
    const old = this._editorDecorations.get(key);
    if (old) {
      for (const { type } of old) {
        editor.setDecorations(type, []);
      }
      this._editorDecorations.delete(key);
    }
  }

  private _updateDecorations(editor: vscode.TextEditor): void {
    const config = getExpoIconsConfig();

    // Always clear previous decorations before recomputing
    this._clearEditorDecorations(editor);

    if (!config.showGutterIcon && !config.showInlineDecoration) {
      return;
    }

    const doc = editor.document;
    const text = doc.getText();
    const themeKind = vscode.window.activeColorTheme.kind;
    const color = getThemeColor(config.theme, themeKind);
    const size = config.previewSize;
    const { enabledSets } = config;

    const tagRegex = buildIconTagRegex(enabledSets);
    const appliedDecorations: Array<{
      type: vscode.TextEditorDecorationType;
      ranges: vscode.DecorationOptions[];
    }> = [];

    // Collect per-type decorations
    const gutterMap = new Map<vscode.TextEditorDecorationType, vscode.DecorationOptions[]>();
    const inlineMap = new Map<vscode.TextEditorDecorationType, vscode.DecorationOptions[]>();

    let match: RegExpExecArray | null;
    tagRegex.lastIndex = 0;

    while ((match = tagRegex.exec(text)) !== null) {
      const setName = match[1];
      const iconName = match[2];

      const entries = this._iconMap[iconName];
      if (!entries) {
        continue;
      }

      const entry = entries.find((e) => e.set === setName) ?? entries[0];
      if (!entry) {
        continue;
      }

      const unicode = entry.unicode;
      const matchStart = doc.positionAt(match.index);
      const matchEnd = doc.positionAt(match.index + match[0].length);

      if (config.showGutterIcon) {
        const gutterType = getIconDecorationType(setName, unicode, entry.path, entry.viewBox, size, color, 'gutter');
        if (!gutterMap.has(gutterType)) {
          gutterMap.set(gutterType, []);
        }
        gutterMap.get(gutterType)!.push({ range: new vscode.Range(matchStart.line, 0, matchStart.line, 0) });
      }

      if (config.showInlineDecoration) {
        const inlineType = getIconDecorationType(setName, unicode, entry.path, entry.viewBox, 14, color, 'inline');
        if (!inlineMap.has(inlineType)) {
          inlineMap.set(inlineType, []);
        }
        inlineMap.get(inlineType)!.push({ range: new vscode.Range(matchEnd.line, matchEnd.character, matchEnd.line, matchEnd.character) });
      }
    }

    // Apply all decorations
    for (const [type, ranges] of gutterMap) {
      editor.setDecorations(type, ranges);
      appliedDecorations.push({ type, ranges });
    }
    for (const [type, ranges] of inlineMap) {
      editor.setDecorations(type, ranges);
      appliedDecorations.push({ type, ranges });
    }

    this._editorDecorations.set(editor.document.uri.toString(), appliedDecorations);
    this._outputChannel.appendLine(`[expo-icons] Applied ${appliedDecorations.length} decoration types to ${doc.fileName}`);
  }

  dispose(): void {
    for (const d of this._disposables) {
      d.dispose();
    }
    clearIconDecorationCache();
  }
}
