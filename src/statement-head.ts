const HEAD_END = /(?:#|<=|>=|<|>|=|[A-Za-z0-9_]+)$/

export function isStatementHead(linePrefix: string): boolean {
  const withoutWord = linePrefix.replace(HEAD_END, "")
  const trimmed = withoutWord.replace(/[ \t]+$/, "")
  if (trimmed.length === 0) {
    return true
  }
  const last = trimmed[trimmed.length - 1]
  return last === "," || last === "[" || last === "("
}

export function currentWord(linePrefix: string): string | undefined {
  const match = linePrefix.match(HEAD_END)
  return match?.[0]
}
