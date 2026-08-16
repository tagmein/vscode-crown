import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { formatSource } from "../src/formatter.ts"
import { parse } from "../src/parser.ts"

const fixtures = join(dirname(fileURLToPath(import.meta.url)), "fixtures")

function readFixture(...parts: string[]): string {
  return readFileSync(join(fixtures, ...parts), "utf8")
}

test("formats messy indent to 1-space blocks", () => {
  const formatted = formatSource(readFixture("crown", "messy.cr"))
  assert.equal(
    formatted,
    `log [
 global Date, new
 at toLocaleString, call
]
`,
  )
})

test("format is idempotent on messy.cr", () => {
  const once = formatSource(readFixture("crown", "messy.cr"))
  assert.equal(formatSource(once), once)
})

test("preserves comma-chained statements", () => {
  const formatted = formatSource("global Date, new, at getMinutes, call\n")
  assert.equal(formatted, "global Date, new, at getMinutes, call\n")
})

test("preserves quoted strings and comments", () => {
  const source = "set title 'Crown Documentation' # heading\nlog 'has # hash'\n"
  const formatted = formatSource(source)
  assert.equal(formatted.includes("'Crown Documentation'"), true)
  assert.equal(formatted.includes("'has # hash'"), true)
  assert.equal(formatted.includes("# heading"), true)
})

test("does not smash invalid source", () => {
  const source = "value 1 ]\n"
  assert.equal(formatSource(source), source)
})

test("ensures a trailing newline and trims trailing spaces", () => {
  assert.equal(formatSource("add 1 2  "), "add 1 2\n")
})

const corpus = [
  ["crown", "time.cr"],
  ["crown", "element.cr"],
  ["crown", "table-row.cr"],
  ["crown", "repl.cr"],
  ["crown", "pick.cr"],
  ["assembly", "hello.ca"],
  ["assembly", "control-flow.ca"],
  ["assembly", "arithmetic.ca"],
] as const

for (const [folder, name] of corpus) {
  test(`formats ${folder}/${name} parse-safely and idempotently`, () => {
    const source = readFixture(folder, name)
    const formatted = formatSource(source)
    const parsed = parse(formatted)
    assert.equal(parsed.ok, true, `${name} became unparsable`)
    assert.equal(formatSource(formatted), formatted)
    assert.equal(formatted.includes("'") || !source.includes("'"), true)
    if (source.includes(",")) {
      assert.equal(formatted.includes(","), true, `${name} dropped comma separators`)
    }
  })
}

test("well-styled corpus files are stable", () => {
  for (const [folder, name] of [
    ["crown", "time.cr"],
    ["crown", "element.cr"],
    ["crown", "table-row.cr"],
    ["assembly", "hello.ca"],
  ] as const) {
    const source = readFixture(folder, name)
    const normalized = source.endsWith("\n") ? source : `${source}\n`
    assert.equal(formatSource(source), normalized, `${name} should keep its layout`)
  }
})

test("single-line blocks stay on one line", () => {
  const formatted = formatSource("set tableRow [ get element, call tr ]\n")
  assert.equal(formatted, "set tableRow [ get element, call tr ]\n")
})
