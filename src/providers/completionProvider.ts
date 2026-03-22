/**
 * src/providers/completionProvider.ts
 *
 * Provides autocomplete for icon names inside JSX name= props on supported icon components.
 * Triggered on " and '.
 * Each item has an embedded SVG preview in its documentation.
 */

import * as vscode from 'vscode';
import { IconMap, formatCodepoint } from '../core/iconData';
import { renderIconSvg, getThemeColor } from '../core/svgRenderer';
import { getExpoIconsConfig, buildNamePropRegex } from '../core/iconSetFilter';

type ProvideCallback = (
  document: vscode.TextDocument,
  position: vscode.Position,
  resolve: (items: vscode.CompletionItem[]) => void
) => void;

/** Typed debounce for the completion provide function */
function debounceProvide(fn: ProvideCallback, ms: number): ProvideCallback {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (document, position, resolve) => {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => fn(document, position, resolve), ms);
  };
}

export function createCompletionProvider(
  iconMap: IconMap
): vscode.CompletionItemProvider {
  // Build completion items for a given set + icon name pair
  function buildCompletionItem(
    iconName: string,
    setName: string,
    unicode: number,
    pathData: string | undefined,
    viewBox: string | undefined,
    color: string
  ): vscode.CompletionItem {
    const item = new vscode.CompletionItem(
      { label: iconName, description: setName },
      vscode.CompletionItemKind.Value
    );

    item.insertText = iconName;
    item.filterText = `${iconName} ${setName}`;
    // Prefix with null character to force sorting above default TS suggestions
    item.sortText = `\0${iconName}`;
    item.detail = formatCodepoint(unicode);

    try {
      const svgUri = renderIconSvg(pathData, viewBox, 32, color);
      const md = new vscode.MarkdownString(
        `![${iconName}](${svgUri})\n\n**${iconName}** · \`${setName}\`\n\n${formatCodepoint(unicode)}`
      );
      md.isTrusted = true;
      md.supportHtml = true;
      item.documentation = md;
    } catch {
      // If rendering fails, still provide the completion without preview
    }

    return item;
  }

  // The actual provide function (will be debounced)
  let lastResult: vscode.CompletionItem[] = [];

  const debouncedProvide = debounceProvide(
    (
      document: vscode.TextDocument,
      position: vscode.Position,
      resolve: (items: vscode.CompletionItem[]) => void
    ) => {
      const config = getExpoIconsConfig();
      const color = getThemeColor(config.theme);
      const { enabledSets } = config;

      // Also look back a few lines to catch multiline JSX
      const lookbackLines = Math.max(0, position.line - 5);
      const lookbackStart = new vscode.Position(lookbackLines, 0);
      const contextText = document.getText(new vscode.Range(lookbackStart, position));

      const namePropRegex = buildNamePropRegex(enabledSets);
      const match = namePropRegex.exec(contextText);

      if (!match) {
        resolve([]);
        return;
      }

      const setName = match[1];
      const items: vscode.CompletionItem[] = [];

      for (const [iconName, entries] of Object.entries(iconMap)) {
        for (const entry of entries) {
          if (entry.set === setName) {
            items.push(buildCompletionItem(iconName, setName, entry.unicode, entry.path, entry.viewBox, color));
          }
        }
      }

      lastResult = items;
      resolve(items);
    },
    200
  );

  return {
    provideCompletionItems(
      document: vscode.TextDocument,
      position: vscode.Position,
      _token: vscode.CancellationToken
    ): vscode.ProviderResult<vscode.CompletionItem[]> {
      return new Promise<vscode.CompletionItem[]>((resolve) => {
        // Quick pre-check: is the cursor potentially inside a name= prop?
        const lineText = document.lineAt(position).text;
        const textOnLine = lineText.substring(0, position.character);
        if (!textOnLine.includes('name=')) {
          resolve(lastResult);
          return;
        }

        debouncedProvide(document, position, resolve);
      });
    },
  };
}
