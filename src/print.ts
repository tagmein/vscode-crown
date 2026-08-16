import { Container, Statement, Token } from "./parser.js"

function indentOf(level: number): string {
  return " ".repeat(level)
}

function printToken(token: Token, indent: number): string {
  if (token.kind === "atom") {
    return token.raw
  }
  return printContainer(token, indent)
}

function printContainer(container: Container, indent: number): string {
  const open = container.kind === "block" ? "[" : "("
  const close = container.kind === "block" ? "]" : ")"
  if (container.statements.length === 0) {
    return `${open} ${close}`
  }
  if (!container.multiline) {
    return `${open} ${printStatementList(container.statements, 0, true)} ${close}`
  }
  const body = printStatementList(container.statements, indent + 1, false)
  return `${open}\n${body}\n${indentOf(indent)}${close}`
}

function printStatement(statement: Statement, indent: number, inline: boolean): string {
  const tokens = statement.tokens.map((token) => printToken(token, indent)).join(" ")
  const comment =
    statement.trailingComment !== null ? ` #${statement.trailingComment.replace(/[ \t]+$/, "")}` : ""
  if (inline) {
    return `${tokens}${comment}`
  }
  return `${indentOf(indent)}${tokens}${comment}`
}

function collapseBlanks(leadingBlanks: number): number {
  if (leadingBlanks <= 0) {
    return 0
  }
  return 1
}

export function printStatementList(statements: Statement[], indent: number, inline: boolean): string {
  let out = ""
  for (let i = 0; i < statements.length; i += 1) {
    const statement = statements[i]
    const text = printStatement(statement, indent, inline)
    if (i === 0) {
      const blanks = inline || indent === 0 ? 0 : collapseBlanks(statement.leadingBlanks)
      out += `${"\n".repeat(blanks)}${text}`
      continue
    }
    const previous = statements[i - 1]
    if (previous.separator === ",") {
      if (statement.leadingBlanks > 0 && !inline) {
        const extraBlanks = statement.leadingBlanks > 1 ? 1 : 0
        out += `,\n${"\n".repeat(extraBlanks)}${printStatement(statement, indent, false)}`
      } else {
        out += `, ${printStatement(statement, indent, true)}`
      }
      continue
    }
    if (inline) {
      out += `, ${printStatement(statement, indent, true)}`
      continue
    }
    const blanks = collapseBlanks(statement.leadingBlanks)
    out += `\n${"\n".repeat(blanks)}${text}`
  }
  return out
}

export function print(statements: Statement[]): string {
  let out = printStatementList(statements, 0, false)
  out = out.replace(/[ \t]+$/gm, "")
  if (out.length > 0 && !out.endsWith("\n")) {
    out += "\n"
  }
  if (out.length === 0) {
    return "\n"
  }
  return out
}
