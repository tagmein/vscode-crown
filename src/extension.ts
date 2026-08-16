import * as vscode from "vscode"
import { createCompletionProvider } from "./completion.js"
import { diagnoseSource } from "./diagnostics.js"
import { formatSource } from "./formatter.js"
import { nameLiterals } from "./names.js"

const SELECTOR: vscode.DocumentSelector = [
  { language: "crown" },
  { language: "crown-assembly" },
]

const CROWN_SELECTOR: vscode.DocumentSelector = { language: "crown" }

export const CROWN_SEMANTIC_LEGEND = new vscode.SemanticTokensLegend(["crownName"], [])

class CrownFormattingProvider implements vscode.DocumentFormattingEditProvider {
  provideDocumentFormattingEdits(document: vscode.TextDocument): vscode.TextEdit[] {
    const original = document.getText()
    const formatted = formatSource(original)
    if (formatted === original) {
      return []
    }
    const fullRange = new vscode.Range(document.positionAt(0), document.positionAt(original.length))
    return [vscode.TextEdit.replace(fullRange, formatted)]
  }
}

function refreshDiagnostics(document: vscode.TextDocument, collection: vscode.DiagnosticCollection): void {
  if (document.languageId !== "crown" && document.languageId !== "crown-assembly") {
    collection.delete(document.uri)
    return
  }
  const issues = diagnoseSource(document.getText(), document.languageId)
  const language = document.languageId === "crown-assembly" ? "Crown Assembly" : "Crown"
  collection.set(
    document.uri,
    issues.map((issue) => {
      const range = new vscode.Range(document.positionAt(issue.start), document.positionAt(issue.end))
      const diagnostic = new vscode.Diagnostic(
        range,
        `Unknown ${language} command '${issue.name}'`,
        vscode.DiagnosticSeverity.Error,
      )
      diagnostic.source = "crown"
      return diagnostic
    }),
  )
}

class CrownSemanticTokensProvider implements vscode.DocumentSemanticTokensProvider {
  provideDocumentSemanticTokens(document: vscode.TextDocument): vscode.SemanticTokens {
    const builder = new vscode.SemanticTokensBuilder(CROWN_SEMANTIC_LEGEND)
    for (const name of nameLiterals(document.getText())) {
      const start = document.positionAt(name.start)
      const end = document.positionAt(name.end)
      if (start.line === end.line) {
        builder.push(start.line, start.character, end.character - start.character, 0, 0)
        continue
      }
      const line = document.lineAt(start.line)
      builder.push(start.line, start.character, Math.max(0, line.text.length - start.character), 0, 0)
    }
    return builder.build()
  }
}

export function activate(context: vscode.ExtensionContext): void {
  const diagnostics = vscode.languages.createDiagnosticCollection("crown")
  const refresh = (document: vscode.TextDocument) => refreshDiagnostics(document, diagnostics)
  for (const document of vscode.workspace.textDocuments) {
    refresh(document)
  }
  context.subscriptions.push(
    diagnostics,
    vscode.workspace.onDidOpenTextDocument(refresh),
    vscode.workspace.onDidChangeTextDocument((event) => refresh(event.document)),
    vscode.workspace.onDidCloseTextDocument((document) => diagnostics.delete(document.uri)),
    vscode.languages.registerCompletionItemProvider(SELECTOR, createCompletionProvider()),
    vscode.languages.registerDocumentFormattingEditProvider(SELECTOR, new CrownFormattingProvider()),
    vscode.languages.registerDocumentRangeFormattingEditProvider(SELECTOR, {
      provideDocumentRangeFormattingEdits(document) {
        return new CrownFormattingProvider().provideDocumentFormattingEdits(document)
      },
    }),
    vscode.languages.registerDocumentSemanticTokensProvider(
      CROWN_SELECTOR,
      new CrownSemanticTokensProvider(),
      CROWN_SEMANTIC_LEGEND,
    ),
  )
}

export function deactivate(): void {}
