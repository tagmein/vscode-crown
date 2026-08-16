/**
 * Lossless Crown CST parser.
 * Source of truth for syntax is the Crown `parse()` state machine
 * (INITIAL, STRING, STRING_ESCAPE, COMMENT, END) in the `crown` engine.
 * This port keeps original lexemes, separators, comments, and blank lines
 * so the formatter can reprint without inventing syntax.
 */

export type Separator = "," | "\n" | null

export interface Atom {
  kind: "atom"
  raw: string
  value: string
  quoted: boolean
  start: number
  end: number
}

export interface Container {
  kind: "block" | "group"
  statements: Statement[]
  multiline: boolean
  ateOpenNewline: boolean
}

export type Token = Atom | Container

export interface Statement {
  tokens: Token[]
  separator: Separator
  trailingComment: string | null
  leadingBlanks: number
}

export type ParseResult =
  | { ok: true; statements: Statement[] }
  | { ok: false; error: string }

const KEYWORDS = new Set(["null", "undefined", "true", "false"])

export function isKeywordToken(text: string): boolean {
  return KEYWORDS.has(text)
}

export function isNumberToken(text: string): boolean {
  return String(parseFloat(text)) === text
}

type StateName = "script" | "string" | "string_escape" | "comment"

interface OpenStatement {
  tokens: Token[]
  leadingBlanks: number
}

interface Control {
  source: string
  index: number
  queue: string
  queueStart: number
  statement: Token[]
  statementLeadingBlanks: number
  block: Container
  stack: Container[]
  statementStack: OpenStatement[]
  prefix: string
  pendingBlanks: number
  pendingTrailingComment: boolean
  stringStart: number
  commentStart: number
}

function emptyBlock(kind: "block" | "group"): Container {
  return { kind, statements: [], multiline: false, ateOpenNewline: false }
}

function pushToken(control: Control, token: Token): void {
  if (control.statement.length === 0) {
    control.statementLeadingBlanks = control.pendingBlanks
    control.pendingBlanks = 0
  }
  control.statement.push(token)
}

function finishStatement(control: Control, separator: Separator): Statement | undefined {
  if (control.statement.length === 0) {
    if (separator === "\n") {
      if (control.stack.length > 1 && control.block.statements.length === 0 && !control.block.ateOpenNewline) {
        control.block.ateOpenNewline = true
      } else {
        control.pendingBlanks += 1
      }
    }
    return undefined
  }
  const statement: Statement = {
    tokens: control.statement,
    separator,
    trailingComment: null,
    leadingBlanks: control.statementLeadingBlanks,
  }
  control.statementLeadingBlanks = 0
  control.block.statements.push(statement)
  control.statement = []
  return statement
}

function flushQueue(control: Control, quoted: boolean, raw?: string): void {
  if (quoted) {
    if (raw === undefined) {
      return
    }
    pushToken(control, {
      kind: "atom",
      raw,
      value: control.queue,
      quoted: true,
      start: control.stringStart,
      end: control.index + 1,
    })
    control.queue = ""
    return
  }
  if (control.queue.length === 0) {
    return
  }
  pushToken(control, {
    kind: "atom",
    raw: control.queue,
    value: control.queue,
    quoted: false,
    start: control.queueStart,
    end: control.index,
  })
  control.queue = ""
}

function markMultiline(control: Control): void {
  for (let i = control.stack.length - 1; i >= 1; i -= 1) {
    control.stack[i].multiline = true
  }
}

function attachTrailingComment(control: Control, body: string): void {
  const statements = control.block.statements
  const last = statements[statements.length - 1]
  if (last) {
    last.trailingComment = body
    last.separator = "\n"
  }
}

export function parse(source: string): ParseResult {
  const top = emptyBlock("block")
  top.multiline = true
  const control: Control = {
    source,
    index: 0,
    queue: "",
    queueStart: 0,
    statement: [],
    statementLeadingBlanks: 0,
    block: top,
    stack: [top],
    statementStack: [],
    prefix: "",
    pendingBlanks: 0,
    pendingTrailingComment: false,
    stringStart: 0,
    commentStart: 0,
  }

  let state: StateName = "script"

  const fail = (message: string, index: number): ParseResult => ({
    ok: false,
    error: `${message} at ${index}, ${JSON.stringify(source.substring(index, index + 20))}`,
  })

  for (let index = 0; index < source.length; index += 1) {
    control.index = index
    const char = source[index]

    if (state === "script") {
      if (char === "\r") {
        continue
      }
      if (char === " ") {
        flushQueue(control, false)
        continue
      }
      if (char === "\n") {
        flushQueue(control, false)
        finishStatement(control, "\n")
        markMultiline(control)
        continue
      }
      if (char === ",") {
        flushQueue(control, false)
        finishStatement(control, ",")
        continue
      }
      if (char === "#") {
        flushQueue(control, false)
        if (control.statement.length > 0) {
          finishStatement(control, null)
          control.pendingTrailingComment = true
        }
        control.queue = ""
        control.commentStart = index
        state = "comment"
        continue
      }
      if (char === "'") {
        flushQueue(control, false)
        control.queue = ""
        control.stringStart = index
        state = "string"
        continue
      }
      if (char === "[") {
        flushQueue(control, false)
        const block = emptyBlock("block")
        pushToken(control, block)
        control.statementStack.push({
          tokens: control.statement,
          leadingBlanks: control.statementLeadingBlanks,
        })
        control.statement = []
        control.statementLeadingBlanks = 0
        control.prefix += "["
        control.stack.push(block)
        control.block = block
        continue
      }
      if (char === "]") {
        if (control.stack.length <= 1 || control.stack[control.stack.length - 1].kind === "group") {
          return fail("Unexpected ] character", index)
        }
        flushQueue(control, false)
        finishStatement(control, null)
        control.stack.pop()
        control.block = control.stack[control.stack.length - 1]
        if (control.prefix[control.prefix.length - 1] !== "[") {
          return fail("no matching opening [ found", index)
        }
        control.prefix = control.prefix.slice(0, -1)
        const parentStatement = control.statementStack.pop()
        if (!parentStatement) {
          return fail("no matching opening [ found", index)
        }
        control.statement = parentStatement.tokens
        control.statementLeadingBlanks = parentStatement.leadingBlanks
        continue
      }
      if (char === "(") {
        flushQueue(control, false)
        const group = emptyBlock("group")
        pushToken(control, group)
        control.statementStack.push({
          tokens: control.statement,
          leadingBlanks: control.statementLeadingBlanks,
        })
        control.statement = []
        control.statementLeadingBlanks = 0
        control.prefix += "("
        control.stack.push(group)
        control.block = group
        continue
      }
      if (char === ")") {
        if (control.stack.length <= 1 || control.stack[control.stack.length - 1].kind !== "group") {
          return fail("Unexpected ) character", index)
        }
        if (control.prefix[control.prefix.length - 1] !== "(") {
          return fail("no matching opening ( found", index)
        }
        control.prefix = control.prefix.slice(0, -1)
        flushQueue(control, false)
        finishStatement(control, null)
        control.stack.pop()
        control.block = control.stack[control.stack.length - 1]
        const parentStatement = control.statementStack.pop()
        if (!parentStatement) {
          return fail("no matching opening ( found", index)
        }
        control.statement = parentStatement.tokens
        control.statementLeadingBlanks = parentStatement.leadingBlanks
        continue
      }
      if (control.queue.length === 0) {
        control.queueStart = index
      }
      control.queue += char
      continue
    }

    if (state === "string") {
      if (char === "\\") {
        state = "string_escape"
        continue
      }
      if (char === "'") {
        const raw = source.slice(control.stringStart, index + 1)
        flushQueue(control, true, raw)
        state = "script"
        continue
      }
      control.queue += char
      continue
    }

    if (state === "string_escape") {
      if (char === "\\" || char === "'") {
        control.queue += char
        state = "string"
        continue
      }
      control.queue += char
      continue
    }

    if (state === "comment") {
      if (char === "\n") {
        const body = source.slice(control.commentStart + 1, index)
        control.queue = ""
        if (control.pendingTrailingComment) {
          attachTrailingComment(control, body)
          control.pendingTrailingComment = false
        } else {
          const commentStatement: Statement = {
            tokens: [
              {
                kind: "atom",
                raw: `#${body}`,
                value: "#",
                quoted: false,
                start: control.commentStart,
                end: index,
              },
            ],
            separator: "\n",
            trailingComment: null,
            leadingBlanks: control.pendingBlanks,
          }
          control.pendingBlanks = 0
          control.block.statements.push(commentStatement)
        }
        markMultiline(control)
        state = "script"
        continue
      }
      continue
    }
  }

  if (state === "string" || state === "string_escape") {
    return { ok: false, error: `Unterminated string` }
  }

  if (state === "comment") {
    const body = source.slice(control.commentStart + 1)
    if (control.pendingTrailingComment) {
      attachTrailingComment(control, body)
      control.pendingTrailingComment = false
    } else {
      const commentStatement: Statement = {
        tokens: [
          {
            kind: "atom",
            raw: `#${body}`,
            value: "#",
            quoted: false,
            start: control.commentStart,
            end: source.length,
          },
        ],
        separator: null,
        trailingComment: null,
        leadingBlanks: control.pendingBlanks,
      }
      control.pendingBlanks = 0
      control.block.statements.push(commentStatement)
    }
    state = "script"
  }

  if (control.block !== top || control.stack.length !== 1) {
    return { ok: false, error: `Unterminated ${control.prefix}` }
  }

  control.index = source.length
  flushQueue(control, false)
  finishStatement(control, null)

  return { ok: true, statements: top.statements }
}
