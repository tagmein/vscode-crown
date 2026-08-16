import { parse } from "./parser.js"
import { print } from "./print.js"

function triviaFix(text: string): string {
  const lines = text.split("\n").map((line) => line.replace(/[ \t]+$/, ""))
  let out = lines.join("\n")
  if (out.length > 0 && !out.endsWith("\n")) {
    out += "\n"
  }
  return out
}

export function formatSource(text: string): string {
  const parsed = parse(text)
  if (!parsed.ok) {
    return triviaFix(text)
  }
  return print(parsed.statements)
}
