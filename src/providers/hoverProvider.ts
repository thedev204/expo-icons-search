/**
 * src/providers/hoverProvider.ts
 *
 * Hover provider for icon names in JSX name= props.
 * Shows a 48×48 SVG preview, icon details, cross-set table, and a JSX snippet.
 */

import * as vscode from 'vscode';
import { IconMap, IconEntry, formatCodepoint } from '../core/iconData';
import { renderIconSvgToFile, getThemeColor } from '../core/svgRenderer';
import { getExpoIconsConfig, buildNamePropRegex } from '../core/iconSetFilter';

/** Regex to locate an icon name inside a name="..." or name='...' prop on a line */
const ICON_NAME_IN_PROP = /name=["']([^"']+)["']/;

export function createHoverProvider(
  iconMap: IconMap,
  outputChannel: vscode.OutputChannel
): vscode.HoverProvider {
  return {
    provideHover(
      document: vscode.TextDocument,
      position: vscode.Position,
      _token: vscode.CancellationToken
    ): vscode.ProviderResult<vscode.Hover> {
      const config = getExpoIconsConfig();
      const color = getThemeColor(config.theme);
      const { enabledSets } = config;

      // Get context text (a few lines back to handle multiline JSX)
      const lookbackLines = Math.max(0, position.line - 5);
      const lookbackStart = new vscode.Position(lookbackLines, 0);
      const lineEnd = document.lineAt(position.line).range.end;
      const contextText = document.getText(new vscode.Range(lookbackStart, lineEnd));

      // Check we're inside a name= prop on a supported icon tag
      const namePropRegex = buildNamePropRegex(enabledSets);
      const textUpToCursor = document.getText(new vscode.Range(lookbackStart, position));
      const contextMatch = namePropRegex.exec(textUpToCursor);

      if (!contextMatch) {
        return undefined;
      }

      const setName = contextMatch[1];

      // Find the icon name on the current line
      const lineText = document.lineAt(position.line).text;
      const propMatch = ICON_NAME_IN_PROP.exec(lineText);
      if (!propMatch) {
        return undefined;
      }

      const iconName = propMatch[1];

      // Check cursor is actually over the icon name string
      const propIndex = lineText.indexOf(`name=`);
      const quoteStart = lineText.indexOf(propMatch[0], propIndex) + 'name='.length + 1;
      const quoteEnd = quoteStart + iconName.length;
      if (position.character < quoteStart || position.character > quoteEnd) {
        return undefined;
      }

      // Look up icon entries
      const entries: IconEntry[] = iconMap[iconName] ?? [];
      const primaryEntry = entries.find((e) => e.set === setName) ?? entries[0];

      if (!primaryEntry) {
        return undefined;
      }

      void contextText; // used via contextMatch above

      const unicode = primaryEntry.unicode;
      const svgFilePath = renderIconSvgToFile(setName, unicode, 48, color, outputChannel);
      const svgFileUri = vscode.Uri.file(svgFilePath);

      // Build cross-set table
      const otherSets = entries.filter((e) => e.set !== primaryEntry.set);
      let crossSetTable = '';
      if (otherSets.length > 0) {
        crossSetTable =
          '\n\n**Also in:**\n\n| Set | Codepoint |\n|-----|----------|\n' +
          otherSets.map((e) => `| ${e.set} | ${formatCodepoint(e.unicode)} |`).join('\n');
      }

      // JSX snippet
      const jsxSnippet = `<${setName} name="${iconName}" size={24} color="#000000" />`;

      const md = new vscode.MarkdownString();
      md.isTrusted = true;
      md.supportHtml = true;
      md.supportThemeIcons = true;
      // Setting baseUri allows VS Code's hover webview to load local file resources
      md.baseUri = svgFileUri;

      md.appendMarkdown(`![${iconName}](${svgFileUri.toString()})\n\n`);
      md.appendMarkdown(`### ${iconName}\n\n`);
      md.appendMarkdown(`| | |\n|---|---|\n`);
      md.appendMarkdown(`| **Set** | ${setName} |\n`);
      md.appendMarkdown(`| **Codepoint** | ${formatCodepoint(unicode)} |\n`);
      md.appendMarkdown(crossSetTable);
      md.appendMarkdown('\n\n**JSX snippet:**\n\n');
      md.appendCodeblock(jsxSnippet, 'jsx');

      // Hover range = the icon name inside the quotes
      const hoverRange = new vscode.Range(
        position.line,
        quoteStart,
        position.line,
        quoteEnd
      );

      return new vscode.Hover(md, hoverRange);
    },
  };
}
