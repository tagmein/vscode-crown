import * as vscode from "vscode"
import { ASSEMBLY_COMMANDS, assemblyCommandSortText } from "./assembly-commands.js"
import { CommandInfo, CROWN_COMMANDS, commandSortText } from "./commands.js"
import { currentWord, isStatementHead } from "./statement-head.js"

function wordRange(document: vscode.TextDocument, position: vscode.Position): vscode.Range | undefined {
  const line = document.lineAt(position.line).text
  const prefix = line.slice(0, position.character)
  const word = currentWord(prefix)
  if (!word) {
    return undefined
  }
  const start = position.character - word.length
  return new vscode.Range(new vscode.Position(position.line, start), position)
}

function toItem(command: CommandInfo, sortText: string, range: vscode.Range | undefined): vscode.CompletionItem {
  const kind =
    command.kind === "keyword" ? vscode.CompletionItemKind.Keyword : vscode.CompletionItemKind.Function
  const item = new vscode.CompletionItem(command.name, kind)
  item.insertText = command.name
  item.detail = command.detail
  item.documentation = new vscode.MarkdownString(command.documentation)
  item.sortText = sortText
  if (range) {
    item.range = range
  }
  return item
}

export function createCompletionProvider(): vscode.CompletionItemProvider {
  return {
    provideCompletionItems(document, position) {
      const linePrefix = document.lineAt(position.line).text.slice(0, position.character)
      if (!isStatementHead(linePrefix)) {
        return []
      }
      const range = wordRange(document, position)
      if (document.languageId === "crown-assembly") {
        return ASSEMBLY_COMMANDS.map((command) => toItem(command, assemblyCommandSortText(command.name), range))
      }
      return CROWN_COMMANDS.map((command) => toItem(command, commandSortText(command.name), range))
    },
  }
}
