import assert from "node:assert/strict"
import test from "node:test"
import { parse } from "../src/parser.ts"

test("records source offsets on atoms", () => {
  const result = parse("add 4 5\n")
  assert.equal(result.ok, true)
  if (!result.ok) {
    return
  }
  const atoms = result.statements[0].tokens
  assert.equal(atoms[0].kind, "atom")
  if (atoms[0].kind === "atom") {
    assert.equal(atoms[0].start, 0)
    assert.equal(atoms[0].end, 3)
  }
  assert.equal(atoms[1].kind, "atom")
  if (atoms[1].kind === "atom") {
    assert.equal(atoms[1].start, 4)
    assert.equal(atoms[1].end, 5)
  }
})

test("parses a simple statement", () => {
  const result = parse("add 4 5\n")
  assert.equal(result.ok, true)
  if (!result.ok) {
    return
  }
  assert.equal(result.statements.length, 1)
  assert.deepEqual(
    result.statements[0].tokens.map((token) => (token.kind === "atom" ? token.raw : token.kind)),
    ["add", "4", "5"],
  )
})

test("treats comma as a statement separator", () => {
  const result = parse("global Date, new\n")
  assert.equal(result.ok, true)
  if (!result.ok) {
    return
  }
  assert.equal(result.statements.length, 2)
  assert.equal(result.statements[0].separator, ",")
  assert.equal(result.statements[1].tokens[0].kind === "atom" && result.statements[1].tokens[0].raw, "new")
})

test("does not treat # inside a string as a comment", () => {
  const result = parse("value 'has # hash'\n")
  assert.equal(result.ok, true)
  if (!result.ok) {
    return
  }
  const atom = result.statements[0].tokens[1]
  assert.equal(atom.kind, "atom")
  if (atom.kind !== "atom") {
    return
  }
  assert.equal(atom.quoted, true)
  assert.equal(atom.raw, "'has # hash'")
})

test("does not treat brackets inside a string as blocks", () => {
  const result = parse("value 'string [ with brackets ]'\n")
  assert.equal(result.ok, true)
  if (!result.ok) {
    return
  }
  assert.equal(result.statements[0].tokens.length, 2)
  const atom = result.statements[0].tokens[1]
  assert.equal(atom.kind, "atom")
  if (atom.kind !== "atom") {
    return
  }
  assert.equal(atom.raw, "'string [ with brackets ]'")
})

test("parses nested blocks and expansion groups", () => {
  const result = parse("list ( value 1, value 2 )\n")
  assert.equal(result.ok, true)
  if (!result.ok) {
    return
  }
  const group = result.statements[0].tokens[1]
  assert.equal(group.kind, "group")
  if (group.kind !== "group") {
    return
  }
  assert.equal(group.multiline, false)
  assert.equal(group.statements.length, 2)
})

test("keeps comments and trailing comments", () => {
  const result = parse("# heading\nadd 1 2 # sum\n")
  assert.equal(result.ok, true)
  if (!result.ok) {
    return
  }
  assert.equal(result.statements.length, 2)
  const comment = result.statements[0].tokens[0]
  assert.equal(comment.kind, "atom")
  if (comment.kind === "atom") {
    assert.equal(comment.raw.startsWith("#"), true)
  }
  assert.equal(result.statements[1].trailingComment, " sum")
})

test("rejects unmatched brackets", () => {
  const result = parse("value 1 ]\n")
  assert.equal(result.ok, false)
})

test("rejects unterminated strings", () => {
  const result = parse("value 'open\n")
  assert.equal(result.ok, false)
})

test("preserves quoted vs unquoted form", () => {
  const result = parse("set title 'Crown Documentation'\n")
  assert.equal(result.ok, true)
  if (!result.ok) {
    return
  }
  const name = result.statements[0].tokens[1]
  const title = result.statements[0].tokens[2]
  assert.equal(name.kind === "atom" && name.quoted, false)
  assert.equal(title.kind === "atom" && title.quoted, true)
})
