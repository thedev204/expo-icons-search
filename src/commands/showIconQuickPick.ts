import * as vscode from 'vscode';
import { IconMap } from '../core/iconData';
import { renderIconSvg, getThemeColor } from '../core/svgRenderer';
import { getExpoIconsConfig, buildNamePropRegex } from '../core/iconSetFilter';

interface IconQuickPickItem extends vscode.QuickPickItem {
  iconName: string;
  setName: string;
  unicode: number;
}

export async function showIconQuickPick(iconMap: IconMap, _outputChannel: vscode.OutputChannel) {
  const activeEditor = vscode.window.activeTextEditor;
  if (!activeEditor) {
    return;
  }

  const document = activeEditor.document;
  const position = activeEditor.selection.active;

  // Determine what we're searching for based on the line and cursor
  // E.g., if we are inside `<Ionicons name="|" />`
  const config = getExpoIconsConfig();
  const namePropRegex = buildNamePropRegex(config.enabledSets);
  
  // Look backwards a few lines to find context
  const lookbackLines = Math.max(0, position.line - 5);
  const lookbackStart = new vscode.Position(lookbackLines, 0);
  const textUpToCursor = document.getText(new vscode.Range(lookbackStart, position));
  
  const contextMatch = namePropRegex.exec(textUpToCursor);
  let filterSet: string | null = null;
  let defaultSearch = '';

  if (contextMatch) {
    filterSet = contextMatch[1];
    // Check if we already typed something inside the name="..." quotes near the cursor
    const lineText = document.lineAt(position.line).text;
    const namePropMatch = /name=["']([^"']*)["']?/.exec(lineText); // loosely matching what's typed
    if (namePropMatch && lineText.indexOf(namePropMatch[0]) <= position.character) {
      // Very basic extraction of what's already typed inside the quote.
      // E.g. name="hom|" -> "hom"
      const quoteStart = lineText.indexOf(namePropMatch[0]) + 6; // 'name="'.length
      if (position.character >= quoteStart) {
        defaultSearch = lineText.substring(quoteStart, position.character);
      }
    }
  }

  const themeKind = vscode.window.activeColorTheme.kind;
  const color = getThemeColor(config.theme, themeKind);

  // Build the QuickPick items
  const items: IconQuickPickItem[] = [];
  
  for (const [iconName, entries] of Object.entries(iconMap)) {
    for (const entry of entries) {
      if (!config.enabledSets.includes(entry.set)) continue;
      // If we are narrowed to a specific set based on cursor context, only show that set
      if (filterSet && entry.set !== filterSet) continue;

      try {
        const svgUri = renderIconSvg(entry.path, entry.viewBox, 16, color);
        items.push({
          label: iconName,
          description: entry.set,
          iconPath: vscode.Uri.parse(svgUri),
          iconName,
          setName: entry.set,
          unicode: entry.unicode,
        });
      } catch (err) {
        // Skip on error
      }
    }
  }

  const quickPick = vscode.window.createQuickPick<IconQuickPickItem>();
  quickPick.items = items;
  quickPick.placeholder = filterSet 
    ? `Search ${filterSet} icons...` 
    : `Search Expo Vector Icons...`;
  quickPick.matchOnDescription = true;
  if (defaultSearch) {
    quickPick.value = defaultSearch;
  }

  quickPick.onDidAccept(() => {
    const selected = quickPick.selectedItems[0];
    if (selected) {
      // Insert the icon name at cursor
      activeEditor.edit((editBuilder) => {
        // If we extracted a partial string, we should replace it.
        // For simplicity, let's just insert at cursor or replace the current word
        // Since we are likely inside `name="|"`, we just replace the word range
        // or just insert if it's empty.
        
        // Let's do a smarter replace: find the quote bounds on the current line
        const line = document.lineAt(position.line).text;
        const namePropRegexMatch = /name=["']([^"']*)["']/.exec(line);
        if (namePropRegexMatch && line.indexOf(namePropRegexMatch[0]) <= position.character) {
          const matchStart = line.indexOf(namePropRegexMatch[0]);
          const innerStart = matchStart + 6;
          const innerEnd = matchStart + 6 + namePropRegexMatch[1].length;
          
          if (position.character >= innerStart && position.character <= innerEnd + 1) {
            // we are inside the quotes. replace the entire contents of the quotes.
            editBuilder.replace(
              new vscode.Range(position.line, innerStart, position.line, innerEnd),
              selected.iconName
            );
          } else {
            editBuilder.insert(position, selected.iconName);
          }
        } else {
           editBuilder.insert(position, selected.iconName);
        }
      });
    }
    quickPick.hide();
  });

  quickPick.onDidHide(() => quickPick.dispose());
  quickPick.show();
}
