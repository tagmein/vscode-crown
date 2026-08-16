import { ASSEMBLY_COMMAND_SET } from "./assembly-commands.js"
import { CROWN_COMMAND_SET } from "./commands.js"
import { parse, Statement } from "./parser.js"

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

function walk(statements: Statement[], known: ReadonlySet<string>, issues: UnknownCommand[]): void {
  for (const statement of statements) {
    const first = statement.tokens[0]
    if (first?.kind === "atom" && first.value !== "#" && !known.has(first.value)) {
      issues.push({ name: first.value, start: first.start, end: first.end })
    }
    const commandName = first?.kind === "atom" ? first.value : undefined
    // `list` and `object` are commands. Their block *entries* are data (keys/values),
    // not nested command statements — unless an entry is itself a nested block.
    const entriesAreData = commandName === "list" || commandName === "object"
    for (const token of statement.tokens) {
      if (token.kind === "atom") {
        continue
      }
      if (entriesAreData) {
        for (const entry of token.statements) {
          for (const entryToken of entry.tokens) {
            if (entryToken.kind !== "atom") {
              walk(entryToken.statements, known, issues)
            }
          }
        }
        continue
      }
      walk(token.statements, known, issues)
    }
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
