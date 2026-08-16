import { isKeywordToken, parse, Statement, Token } from "./parser.js"

export interface NameLiteral {
  name: string
  start: number
  end: number
}

const PATH_COMMANDS = new Set(["get", "global", "at", "to", "unset"])
const SET_COMMANDS = new Set(["set", "set_raw"])

function isNameAtom(token: Token): token is Extract<Token, { kind: "atom" }> {
  if (token.kind !== "atom") {
    return false
  }
  if (token.value === "#" || token.value === "*") {
    return false
  }
  if (!token.quoted && isKeywordToken(token.value)) {
    return false
  }
  return true
}

function markAtom(token: Token, names: NameLiteral[]): void {
  if (isNameAtom(token)) {
    names.push({ name: token.value, start: token.start, end: token.end })
  }
}

function dataCommandName(token: Token | undefined): "list" | "object" | undefined {
  if (token?.kind === "atom" && (token.value === "list" || token.value === "object")) {
    return token.value
  }
  return undefined
}

function walkValue(token: Token, names: NameLiteral[]): void {
  walkValueTokens([token], names)
}

function walkValueTokens(tokens: Token[], names: NameLiteral[]): void {
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]
    if (token.kind === "atom") {
      continue
    }
    const kind = dataCommandName(tokens[index - 1])
    if (kind === "object") {
      walkObjectData(token.statements, names)
    } else if (kind === "list") {
      walkListData(token.statements, names)
    } else {
      walk(token.statements, names)
    }
  }
}

function walkObjectData(entries: Statement[], names: NameLiteral[]): void {
  for (const entry of entries) {
    const [key, ...rest] = entry.tokens
    if (key?.kind === "atom") {
      markAtom(key, names)
    } else if (key) {
      walk(key.statements, names)
    }
    walkValueTokens(rest, names)
  }
}

function walkListData(entries: Statement[], names: NameLiteral[]): void {
  walk(entries, names)
}

function markNameArgs(tokens: Token[], names: NameLiteral[]): void {
  for (const token of tokens) {
    if (token.kind === "atom") {
      markAtom(token, names)
    } else {
      walk(token.statements, names)
    }
  }
}

function walk(statements: Statement[], names: NameLiteral[]): void {
  for (const statement of statements) {
    const [command, ...args] = statement.tokens
    const commandName = command?.kind === "atom" ? command.value : undefined

    if (commandName && PATH_COMMANDS.has(commandName)) {
      markNameArgs(args, names)
      continue
    }

    if (commandName && SET_COMMANDS.has(commandName)) {
      if (args.length === 0) {
        continue
      }
      const last = args[args.length - 1]
      const prev = args[args.length - 2]
      if (last && last.kind !== "atom" && dataCommandName(prev)) {
        markNameArgs(args.slice(0, -2), names)
        walkValueTokens(args.slice(-2), names)
        continue
      }
      markNameArgs(args.slice(0, -1), names)
      walkValue(last, names)
      continue
    }

    if (commandName === "function") {
      const last = args[args.length - 1]
      const parameters = last && last.kind !== "atom" ? args.slice(0, -1) : args
      markNameArgs(parameters, names)
      if (last && last.kind !== "atom") {
        walk(last.statements, names)
      }
      continue
    }

    if (commandName === "object") {
      for (const token of args) {
        if (token.kind === "atom") {
          continue
        }
        walkObjectData(token.statements, names)
      }
      continue
    }

    if (commandName === "clone") {
      if (args[0]) {
        if (args[0].kind === "atom") {
          markAtom(args[0], names)
        } else {
          walk(args[0].statements, names)
        }
      }
      walkValueTokens(args.slice(1), names)
      continue
    }

    if (commandName === "list") {
      walkValueTokens(args, names)
      continue
    }

    if (command && command.kind !== "atom") {
      walk(command.statements, names)
    }
    walkValueTokens(args, names)
  }
}

export function nameLiterals(source: string): NameLiteral[] {
  const parsed = parse(source)
  if (!parsed.ok) {
    return []
  }
  const names: NameLiteral[] = []
  walk(parsed.statements, names)
  return names
}
