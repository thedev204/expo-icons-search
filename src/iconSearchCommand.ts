/**
 * src/iconSearchCommand.ts
 *
 * Command: expo-icons.search
 * Shows a QuickPick over all enabled icon sets.
 * On selection, inserts a JSX snippet at cursor and auto-imports the icon set
 * from '@expo/vector-icons' if not already imported.
 */

import * as vscode from 'vscode';
import { IconMap, formatCodepoint } from './iconData';
import { getExpoIconsConfig } from './iconSetFilter';

const EXPO_VECTOR_ICONS_PKG = '@expo/vector-icons';

interface IconQuickPickItem extends vscode.QuickPickItem {
  setName: string;
  iconName: string;
  unicode: number;
}

/**
 * Ensures that `setName` is imported from '@expo/vector-icons' in the given document.
 *
 * Cases handled:
 *  1. Import line already contains the set name → do nothing.
 *  2. Import line exists but is missing the set name → add it to the named imports.
 *  3. No import from '@expo/vector-icons' at all → prepend a new import statement.
 */
async function addImportIfNeeded(
  editor: vscode.TextEditor,
  setName: string
): Promise<void> {
  const document = editor.document;
  const text = document.getText();

  // Regex to find an existing import from '@expo/vector-icons'
  // Matches: import { ... } from '@expo/vector-icons'  (single or double quotes, optional semicolon)
  const importRegex =
    /^(import\s*\{)([^}]*?)(\}\s*from\s*['"]@expo\/vector-icons['"][^\n]*)/m;

  const match = importRegex.exec(text);

  if (match) {
    // An import from '@expo/vector-icons' already exists
    const existingNames = match[2];

    // Check if setName is already present as a whole word
    const nameList = existingNames.split(',').map((s) => s.trim()).filter(Boolean);
    if (nameList.includes(setName)) {
      // Already imported — nothing to do
      return;
    }

    // Add setName to the existing import's named exports
    const updatedNames = [...nameList, setName].sort().join(', ');
    const originalImport = match[0];
    const updatedImport = `${match[1]} ${updatedNames} ${match[3]}`;

    const startPos = document.positionAt(text.indexOf(originalImport));
    const endPos = document.positionAt(text.indexOf(originalImport) + originalImport.length);

    await editor.edit((editBuilder) => {
      editBuilder.replace(new vscode.Range(startPos, endPos), updatedImport);
    });
  } else {
    // No import from '@expo/vector-icons' — prepend a new one.
    // Insert after the last existing import block, or at line 0 if none.
    const insertLine = findImportInsertLine(text);
    const importStatement = `import { ${setName} } from '${EXPO_VECTOR_ICONS_PKG}';\n`;

    await editor.edit((editBuilder) => {
      editBuilder.insert(new vscode.Position(insertLine, 0), importStatement);
    });
  }
}

/**
 * Find the best line number at which to insert a new import statement.
 * Strategy: insert after the last contiguous block of import statements near the top.
 * Falls back to line 0 if none found.
 */
function findImportInsertLine(text: string): number {
  const lines = text.split('\n');
  let lastImportLine = -1;

  // Scan the first 100 lines to find imports
  const scanLimit = Math.min(lines.length, 100);
  for (let i = 0; i < scanLimit; i++) {
    const trimmed = lines[i].trim();
    // Match import or require lines
    if (/^import\s/.test(trimmed) || /^(const|let|var)\s+\S+\s*=\s*require\(/.test(trimmed)) {
      lastImportLine = i;
    }
  }

  // Insert after the last import line (or at the top if no imports found)
  return lastImportLine + 1;
}

export function registerIconSearchCommand(
  context: vscode.ExtensionContext,
  iconMap: IconMap,
  _outputChannel: vscode.OutputChannel
): vscode.Disposable {
  void context; // ExtensionContext is part of the API signature for consistency

  return vscode.commands.registerCommand('expo-icons.search', async () => {
    const config = getExpoIconsConfig();
    const { enabledSets } = config;
    const enabledSetNames = new Set(enabledSets);

    // Build quick pick items from all enabled sets
    const items: IconQuickPickItem[] = [];
    for (const [iconName, entries] of Object.entries(iconMap)) {
      for (const entry of entries) {
        if (!enabledSetNames.has(entry.set)) {
          continue;
        }
        items.push({
          label: `$(symbol-color) ${iconName}`,
          description: entry.set,
          detail: formatCodepoint(entry.unicode),
          setName: entry.set,
          iconName,
          unicode: entry.unicode,
        });
      }
    }

    // Sort alphabetically by icon name
    items.sort((a, b) => a.iconName.localeCompare(b.iconName));

    const selected = await vscode.window.showQuickPick(items, {
      matchOnDescription: true,
      matchOnDetail: false,
      placeHolder: 'Search icon by name or set (e.g. "home", "Material")',
      title: 'Expo Vector Icons — Search & Insert',
    });

    if (!selected) {
      return;
    }

    const { setName, iconName } = selected;
    const jsxSnippet = `<${setName} name="${iconName}" size={\${1:24}} color="\${2:#000000}" />`;

    const editor = vscode.window.activeTextEditor;

    if (editor) {
      // Insert the JSX snippet at cursor
      await editor.insertSnippet(
        new vscode.SnippetString(jsxSnippet),
        editor.selection.active
      );

      // Auto-import the icon set if not already imported
      await addImportIfNeeded(editor, setName);
    } else {
      // No editor open — copy to clipboard
      const plainJsx = `<${setName} name="${iconName}" size={24} color="#000000" />`;
      await vscode.env.clipboard.writeText(plainJsx);
      void vscode.window.showInformationMessage(
        `Copied to clipboard: ${plainJsx}`
      );
    }
  });
}
