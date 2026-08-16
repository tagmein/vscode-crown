import { ASSEMBLY_COMMAND_SET } from "./assembly-commands.js"
import { CROWN_COMMAND_SET } from "./commands.js"
import { parse, Statement, Token } from "./parser.js"

export interface UnknownCommand {
  name: string
  start: number
  end: number
}

export function commandSetForLanguage(languageId: string): ReadonlySet<string> | undefined {
  if (languageId === "crown") {
    return CROWN_COMMAND_SET
  }
  if (languageId === "crown-assembly") {
    return ASSEMBLY_COMMAND_SET
  }
  return undefined
}

export function unknownCommands(statements: Statement[], known: ReadonlySet<string>): UnknownCommand[] {
  const issues: UnknownCommand[] = []
  walk(statements, known, issues)
  return issues
}

function dataCommandName(token: Token | undefined): "list" | "object" | undefined {
  if (token?.kind === "atom" && (token.value === "list" || token.value === "object")) {
    return token.value
  }
  return undefined
}

function walk(statements: Statement[], known: ReadonlySet<string>, issues: UnknownCommand[]): void {
  for (const statement of statements) {
    const first = statement.tokens[0]
    if (first?.kind === "atom" && first.value !== "#" && !known.has(first.value)) {
      issues.push({ name: first.value, start: first.start, end: first.end })
    }
    walkTokens(statement.tokens, known, issues)
  }
}

function walkTokens(tokens: Token[], known: ReadonlySet<string>, issues: UnknownCommand[]): void {
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]
    if (token.kind === "atom") {
      continue
    }
    const kind = dataCommandName(tokens[index - 1])
    if (kind) {
      walkDataEntries(token.statements, known, issues, kind)
    } else {
      walk(token.statements, known, issues)
    }
  }
}

function walkDataEntries(
  entries: Statement[],
  known: ReadonlySet<string>,
  issues: UnknownCommand[],
  kind: "list" | "object",
): void {
  for (const entry of entries) {
    if (kind === "object") {
      const [key, ...value] = entry.tokens
      if (key && key.kind !== "atom") {
        walk(key.statements, known, issues)
      }
      walkTokens(value, known, issues)
      continue
    }
    walkTokens(entry.tokens, known, issues)
  }
}

export function diagnoseSource(source: string, languageId: string): UnknownCommand[] {
  const known = commandSetForLanguage(languageId)
  if (!known) {
    return []
  }
  const parsed = parse(source)
  if (!parsed.ok) {
    return []
  }
  return unknownCommands(parsed.statements, known)
}
