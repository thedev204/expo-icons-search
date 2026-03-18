/**
 * src/extension.ts
 *
 * Main entry point for the expo-icons-search VS Code extension.
 * Registers all providers and commands, handles lifecycle and config changes.
 */

import * as vscode from 'vscode';
import { loadIconData, clearIconDataCache } from './core/iconData';
import { getExpoIconsConfig } from './core/iconSetFilter';
import { createCompletionProvider } from './providers/completionProvider';
import { createHoverProvider } from './providers/hoverProvider';
import { DecorationProvider } from './providers/decorationProvider';
import { registerIconSearchCommand } from './commands/iconSearchCommand';

// Supported language IDs for provider registration
const SUPPORTED_LANGUAGES = [
  'javascript',
  'typescript',
  'javascriptreact',
  'typescriptreact',
];

// Supported trigger characters for completion
const TRIGGER_CHARACTERS = ['"', "'"];

let outputChannel: vscode.OutputChannel;
let decorationProvider: DecorationProvider | undefined;
let disposables: vscode.Disposable[] = [];

/**
 * Register all language providers (completion + hover).
 * Returns the disposables so they can be cleaned up on config change.
 */
function registerProviders(context: vscode.ExtensionContext): vscode.Disposable[] {
  const newDisposables: vscode.Disposable[] = [];

  const iconMap = loadIconData(outputChannel);
  if (!iconMap) {
    outputChannel.appendLine('[expo-icons] Icon data not loaded — providers not registered.');
    return newDisposables;
  }

  const completionProvider = createCompletionProvider(iconMap, outputChannel);
  const hoverProvider = createHoverProvider(iconMap, outputChannel);

  for (const language of SUPPORTED_LANGUAGES) {
    newDisposables.push(
      vscode.languages.registerCompletionItemProvider(
        { language, scheme: 'file' },
        completionProvider,
        ...TRIGGER_CHARACTERS
      )
    );
    newDisposables.push(
      vscode.languages.registerHoverProvider(
        { language, scheme: 'file' },
        hoverProvider
      )
    );
  }

  outputChannel.appendLine(
    `[expo-icons] Registered completion + hover providers for ${SUPPORTED_LANGUAGES.length} languages.`
  );

  // Set up decoration provider
  if (decorationProvider) {
    decorationProvider.dispose();
  }
  decorationProvider = new DecorationProvider(iconMap, outputChannel);
  decorationProvider.activate();
  newDisposables.push(decorationProvider);

  // Register search command
  const config = getExpoIconsConfig();
  outputChannel.appendLine(
    `[expo-icons] Enabled sets: ${config.enabledSets.join(', ')}`
  );

  newDisposables.push(
    registerIconSearchCommand(context, iconMap, outputChannel)
  );

  return newDisposables;
}

export function activate(context: vscode.ExtensionContext): void {
  outputChannel = vscode.window.createOutputChannel('Expo Vector Icons');
  outputChannel.appendLine('[expo-icons] Extension activating...');

  // Initial provider registration
  disposables = registerProviders(context);
  context.subscriptions.push(...disposables);

  // Re-register providers when expo-icons configuration changes
  const configChangeDisposable = vscode.workspace.onDidChangeConfiguration((event) => {
    if (event.affectsConfiguration('expo-icons')) {
      outputChannel.appendLine('[expo-icons] Configuration changed — re-registering providers...');

      for (const d of disposables) {
        d.dispose();
      }

      clearIconDataCache();

      disposables = registerProviders(context);
      context.subscriptions.push(...disposables);
    }
  });

  context.subscriptions.push(configChangeDisposable);
  context.subscriptions.push(outputChannel);

  outputChannel.appendLine('[expo-icons] Extension activated successfully.');
}

export function deactivate(): void {
  for (const d of disposables) {
    d.dispose();
  }
  disposables = [];
  decorationProvider = undefined;
  outputChannel?.appendLine('[expo-icons] Extension deactivated.');
}
