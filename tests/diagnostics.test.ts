import assert from "node:assert/strict"
import test from "node:test"
import { diagnoseSource } from "../src/diagnostics.ts"

test("flags an unknown command at statement head", () => {
  const issues = diagnoseSource("foo 1 2\n", "crown")
  assert.equal(issues.length, 1)
  assert.equal(issues[0].name, "foo")
  assert.equal(issues[0].start, 0)
  assert.equal(issues[0].end, 3)
})

test("does not flag known commands", () => {
  assert.deepEqual(diagnoseSource("set foo 1\nlog [ get foo ]\n", "crown"), [])
})

test("does not flag unknown words in argument position", () => {
  assert.deepEqual(diagnoseSource("set title Crown\nlog The sum is 9\n", "crown"), [])
})

test("flags unknown commands after comma and inside blocks", () => {
  const issues = diagnoseSource("add 1, foo 2\nfunction x [\n bar 3\n]\n", "crown")
  assert.deepEqual(
    issues.map((issue) => issue.name),
    ["foo", "bar"],
  )
})

test("accepts true, false, and comment commands", () => {
  assert.deepEqual(diagnoseSource("# note\ntrue [\n log hi\n]\nfalse [\n log no\n]\n", "crown"), [])
})

test("flags a quoted unknown command at statement head", () => {
  const issues = diagnoseSource("'nope' 1\n", "crown")
  assert.equal(issues.length, 1)
  assert.equal(issues[0].name, "nope")
})

test("does not diagnose when the file cannot be parsed", () => {
  assert.deepEqual(diagnoseSource("value 1 ]\n", "crown"), [])
})

test("list and object are valid commands", () => {
  assert.deepEqual(diagnoseSource("list 1 2 3\n", "crown"), [])
  assert.deepEqual(diagnoseSource("list [ 1, 2, 3, 4 ]\n", "crown"), [])
  assert.deepEqual(diagnoseSource("object [ a 1, b 2 ]\n", "crown"), [])
})

test("does not treat list and object entries as command position", () => {
  assert.deepEqual(diagnoseSource("list [ Name, Symbol, Description ]\n", "crown"), [])
})

test("still flags a misspelled list or object command", () => {
  const listTypo = diagnoseSource("lst 1 2\n", "crown")
  assert.equal(listTypo.length, 1)
  assert.equal(listTypo[0].name, "lst")
  const objectTypo = diagnoseSource("obj a 1\n", "crown")
  assert.equal(objectTypo.length, 1)
  assert.equal(objectTypo[0].name, "obj")
})

test("still flags unknown commands inside nested blocks in a list", () => {
  const issues = diagnoseSource("list [ [ foo 1 ] ]\n", "crown")
  assert.equal(issues.length, 1)
  assert.equal(issues[0].name, "foo")
})

test("does not treat object keys inside a nested list entry as commands", () => {
  const src = `list [
 object [
  site starryui.com
  mount ui/lib/starry
 ]
]
`
  assert.deepEqual(diagnoseSource(src, "crown"), [])
})

test("does not treat object keys when object is a value after a key", () => {
  assert.deepEqual(diagnoseSource("object [ config object [ site x ] ]\n", "crown"), [])
})

test("does not treat list entries when list is a value after a key", () => {
  assert.deepEqual(diagnoseSource("object [ items list [ Name, Symbol ] ]\n", "crown"), [])
})

test("does not treat object keys when object is a set argument", () => {
  assert.deepEqual(diagnoseSource("set foo object [ site x ]\n", "crown"), [])
})

test("still flags commands in a value block when the key is named list", () => {
  const issues = diagnoseSource("object [ list [ foo 1 ] ]\n", "crown")
  assert.equal(issues.length, 1)
  assert.equal(issues[0].name, "foo")
})

test("does not flag comments in Crown Assembly", () => {
  assert.deepEqual(diagnoseSource("# Hello World\nlog hi\n", "crown-assembly"), [])
})

test("uses Crown Assembly commands for .ca language id", () => {
  assert.deepEqual(diagnoseSource("register_get 0\n", "crown-assembly"), [])
  const issues = diagnoseSource("set foo 1\n", "crown-assembly")
  assert.equal(issues.length, 1)
  assert.equal(issues[0].name, "set")
})
