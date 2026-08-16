import assert from "node:assert/strict"
import test from "node:test"
import { nameLiterals } from "../src/names.ts"

function namesOf(source: string): string[] {
  return nameLiterals(source).map((name) => name.name)
}

test("set path segments are names; the value is not", () => {
  assert.deepEqual(namesOf("set a b c d\n"), ["a", "b", "c"])
})

test("to arguments are names", () => {
  assert.deepEqual(namesOf("to foo\n"), ["foo"])
})

test("get path segments are names", () => {
  assert.deepEqual(namesOf("get x y z\n"), ["x", "y", "z"])
})

test("computed get blocks are not names; nested literals are", () => {
  assert.deepEqual(namesOf("get [ get a ]\n"), ["a"])
})

test("function parameters are names", () => {
  assert.deepEqual(namesOf("function arg [\n log hi\n]\n"), ["arg"])
})

test("object shorthand keys are names", () => {
  assert.deepEqual(namesOf("object [ key1 ]\n"), ["key1"])
})

test("object key-value entries mark only keys as names", () => {
  assert.deepEqual(namesOf("object [ key1 value1, key2 2314 ]\n"), ["key1", "key2"])
})

test("global path segments are names", () => {
  assert.deepEqual(namesOf("global document createElement\n"), ["document", "createElement"])
})

test("unset and at path segments are names", () => {
  assert.deepEqual(namesOf("unset foo bar\n"), ["foo", "bar"])
  assert.deepEqual(namesOf("at document body\n"), ["document", "body"])
})

test("set_raw matches set name positions", () => {
  assert.deepEqual(namesOf("set_raw a b c d\n"), ["a", "b", "c"])
})

test("clone's optional name is a name literal", () => {
  assert.deepEqual(namesOf("clone session\n"), ["session"])
})

test("nested names inside set values and computed paths", () => {
  assert.deepEqual(namesOf("set [ get tableCell ] innerHTML [ get cell ]\n"), ["tableCell", "innerHTML", "cell"])
})

test("list entries are not names unless nested commands introduce them", () => {
  assert.deepEqual(namesOf("list [ Name, Symbol ]\n"), [])
  assert.deepEqual(namesOf("list [ [ get foo ] ]\n"), ["foo"])
})

test("object keys inside a nested list entry are names", () => {
  const src = `list [
 object [
  site starryui.com
  mount ui/lib/starry
 ]
]
`
  assert.deepEqual(namesOf(src), ["site", "mount"])
})

test("object keys stay names when object is a value after a key", () => {
  assert.deepEqual(namesOf("object [ config object [ site x ] ]\n"), ["config", "site"])
})

test("list-as-value entries are not names", () => {
  assert.deepEqual(namesOf("object [ items list [ Name, Symbol ] ]\n"), ["items"])
})

test("object keys stay names when object is a set argument", () => {
  assert.deepEqual(namesOf("set foo object [ site x ]\n"), ["foo", "site"])
})

test("a key named list is a name; its value block is not object data", () => {
  assert.deepEqual(namesOf("object [ list [ foo 1 ] ]\n"), ["list"])
})
