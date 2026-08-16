/**
 * Crown command metadata.
 * Source of truth is the Crown `me` object; re-sync when the engine adds commands.
 * Skip non-commands: id, prefix getter, toString, _check_error.
 * Descriptions and examples come from documentation.cr when present.
 */

export type CompletionKind = "function" | "keyword"

export interface CommandInfo {
  name: string
  detail: string
  documentation: string
  kind: CompletionKind
}

const PRIORITY = [
  "set",
  "get",
  "at",
  "call",
  "log",
  "function",
  "true",
  "false",
  "pick",
  "list",
  "object",
  "load",
  "point",
]

export function commandSortText(name: string): string {
  const index = PRIORITY.indexOf(name)
  const rank = index === -1 ? 50 : index
  return `${String(rank).padStart(2, "0")}_${name}`
}

export const CROWN_COMMANDS: CommandInfo[] = [
  {
    name: "#",
    detail: "# comment",
    documentation: "Creates a comment.\n\n```\n# a comment\n```",
    kind: "keyword",
  },
  {
    name: "<",
    detail: "< value",
    documentation: "Returns true if current is less than argument.\n\n```\nvalue 4, < 5\n```",
    kind: "keyword",
  },
  {
    name: "<=",
    detail: "<= value",
    documentation: "Returns true if current is less than or equal to argument.\n\n```\nvalue 5, <= 5\n```",
    kind: "keyword",
  },
  {
    name: "=",
    detail: "= value",
    documentation: "Returns true if current is equal to argument.\n\n```\nvalue 5, = 5\n```",
    kind: "keyword",
  },
  {
    name: ">",
    detail: "> value",
    documentation: "Returns true if current is greater than argument.\n\n```\nvalue 6, > 5\n```",
    kind: "keyword",
  },
  {
    name: ">=",
    detail: ">= value",
    documentation: "Returns true if current is greater than or equal to argument.\n\n```\nvalue 5, >= 5\n```",
    kind: "keyword",
  },
  {
    name: "add",
    detail: "add …numbers",
    documentation: "Sums all arguments, and the focus if it is a number (example returns 6).\n\n```\nadd 1 2 3\n```",
    kind: "function",
  },
  {
    name: "all",
    detail: "all …values",
    documentation: "Returns the logical AND of all arguments (example returns false).\n\n```\nall true false true\n```",
    kind: "function",
  },
  {
    name: "any",
    detail: "any …values",
    documentation: "Returns the logical OR of all arguments (example returns true).\n\n```\nany true false true\n```",
    kind: "function",
  },
  {
    name: "at",
    detail: "at …path",
    documentation: "Sets focus to a property of focus (example will have focus set to the body element).\n\n```\nat document body\n```",
    kind: "function",
  },
  {
    name: "call",
    detail: "call …args",
    documentation:
      "Invokes a function (example calls alert with `'Hello'`). Updates the focus to the return value. To retain the function in focus and ignore the return value, use tell instead.\n\n```\nat alert, call Hello\n```",
    kind: "function",
  },
  {
    name: "clear_error",
    detail: "clear_error",
    documentation: "Clears a captured error, allowing code walk to proceed.\n\n```\nclear_error\n```",
    kind: "function",
  },
  {
    name: "clone",
    detail: "clone [name]",
    documentation: "Clones the current scope, retaining inheritance (in example, new scope has x set to 4).\n\n```\nclone, set x 4\n```",
    kind: "function",
  },
  {
    name: "comment",
    detail: "comment",
    documentation: "Returns the last comment (example returns `'a comment'`).\n\n```\nlog [ comment ]\n```",
    kind: "function",
  },
  {
    name: "current",
    detail: "current",
    documentation: "Returns the implicit focus (example logs `'4'`).\n\n```\nvalue 4, log [ current ]\n```",
    kind: "function",
  },
  {
    name: "current_error",
    detail: "current_error",
    documentation: "Returns the captured error, if any.\n\n```\ncurrent_error\n```",
    kind: "function",
  },
  {
    name: "default",
    detail: "default value",
    documentation: "Returns the argument if the focus is undefined or null.\n\n```\nget foo, default 4\n```",
    kind: "function",
  },
  {
    name: "divide",
    detail: "divide …numbers",
    documentation: "Divides the focus by the argument(s).\n\n```\nvalue 4, divide 2\n```",
    kind: "function",
  },
  {
    name: "do",
    detail: "do [ block ]",
    documentation: "Run some code without modifying the focus.\n\n```\ndo [ call abc ]\n```",
    kind: "function",
  },
  {
    name: "drop",
    detail: "drop …conditions",
    documentation: "Sets current to undefined if any condition is true (keep if all return false).\n\n```\nget items, drop [ is empty ]\n```",
    kind: "function",
  },
  {
    name: "each",
    detail: "each [ function item index [ … ] ]",
    documentation: "Calls a function with two arguments for each item in an Array.\n\n```\neach [ function item index [ ... ] ]\n```",
    kind: "function",
  },
  {
    name: "entries",
    detail: "entries",
    documentation: "Sets focus to `Object.entries` of the current object.\n\n```\nentries\n```",
    kind: "function",
  },
  {
    name: "error",
    detail: "error …message",
    documentation: "Throws an error with the given message.\n\n```\nerror Something went wrong\n```",
    kind: "function",
  },
  {
    name: "false",
    detail: "false [ block ]",
    documentation:
      "Runs the associated code block if focus is falsy. With no block, sets focus to false.\n\n```\nvalue 4, > 5, false [ log No ]\n```",
    kind: "function",
  },
  {
    name: "filter",
    detail: "filter [ function item index [ … ] ]",
    documentation: "Filters an array by calling a test function for each item in an Array.\n\n```\nfilter [ function item index [ ... ] ]\n```",
    kind: "function",
  },
  {
    name: "find",
    detail: "find [ function item index [ … ] ]",
    documentation:
      "Extracts a single item from an array by calling a test function for each item until a match is found.\n\n```\nfind [ function item index [ ... ] ]\n```",
    kind: "function",
  },
  {
    name: "function",
    detail: "function …args [ block ]",
    documentation: "Creates a function with some named arguments and a function block.\n\n```\nfunction arg1 arg2 [ ... ]\n```",
    kind: "function",
  },
  {
    name: "get",
    detail: "get …name",
    documentation: "Read the name from the current scope (example will log the value of foo).\n\n```\nlog [ get foo ]\n```",
    kind: "function",
  },
  {
    name: "get_error",
    detail: "get_error",
    documentation: "Gets the error message from a try block.\n\n```\ntry [ ... ] [ get_error ]\n```",
    kind: "function",
  },
  {
    name: "global",
    detail: "global …name",
    documentation:
      "Read the name from the global scope (example will log the title of the current document).\n\n```\nlog [ global document title ]\n```",
    kind: "function",
  },
  {
    name: "group",
    detail: "group [ function item [ … ] ]",
    documentation: "Groups an Array by the return value of the given function.\n\n```\ngroup [ function item [ get item key ] ]\n```",
    kind: "function",
  },
  {
    name: "is",
    detail: "is value",
    documentation: "The same as `=`.\n\n```\nvalue 5, is 5\n```",
    kind: "function",
  },
  {
    name: "it",
    detail: "it",
    documentation: "Returns the current value (alias for current).\n\n```\nvalue 5, log [ it ]\n```",
    kind: "function",
  },
  {
    name: "keep",
    detail: "keep …conditions",
    documentation: "Sets current to undefined if all conditions are false (keep if any return true).\n\n```\nget items, keep [ is valid ]\n```",
    kind: "function",
  },
  {
    name: "list",
    detail: "list …items",
    documentation: "Creates an Array.\n\n```\nlist [ 1, 2, 3, 4 ]\n# or\nlist 1 2 3 4\n```",
    kind: "function",
  },
  {
    name: "load",
    detail: "load path",
    documentation: "Loads a Crown module into memory, but does not run it.\n\n```\nload ./path/to/file.cr\n```",
    kind: "function",
  },
  {
    name: "log",
    detail: "log …values",
    documentation: "Logs all arguments to the console.\n\n```\nlog foo is [ get foo ]\n```",
    kind: "function",
  },
  {
    name: "loop",
    detail: "loop [ block ]",
    documentation: "Loops while current is defined.\n\n```\nvalue 5, loop [ log [ current ], subtract 1, keep [ > 0 ] ]\n```",
    kind: "function",
  },
  {
    name: "map",
    detail: "map [ function item index [ … ] ]",
    documentation:
      "Constructs a new Array with the results of calling a function with two arguments for each item in an Array.\n\n```\nmap [ function item index [ ... ] ]\n```",
    kind: "function",
  },
  {
    name: "multiply",
    detail: "multiply …numbers",
    documentation: "Returns the product of all arguments, and the focus if it is a number (example returns 27).\n\n```\nmultiply 3 9\n```",
    kind: "function",
  },
  {
    name: "names",
    detail: "names",
    documentation: "Return an object with all names in scope (example returns `{foo: \"bar\"}`).\n\n```\nset foo bar, names\n```",
    kind: "function",
  },
  {
    name: "new",
    detail: "new …args",
    documentation: "Creates a new instance of a class in focus.\n\n```\nglobal Date, new\n```",
    kind: "function",
  },
  {
    name: "not",
    detail: "not",
    documentation: "Boolean invert of focus (example returns true).\n\n```\nvalue 4, is 5, not\n```",
    kind: "function",
  },
  {
    name: "object",
    detail: "object [ key value, … ]",
    documentation: "Creates an object with given key-value pairs (example returns `{ a: 1, b: 2 }`).\n\n```\nobject [ a 1, b 2 ]\n```",
    kind: "function",
  },
  {
    name: "pick",
    detail: "pick [ condition … ] …",
    documentation: "Selects from multiple options (example returns `'medium'`).\n\n```\nvalue 7, pick [ < 5, value small ] [ < 10, value medium ] [ true, value large ]\n```",
    kind: "function",
  },
  {
    name: "point",
    detail: "point [value]",
    documentation: "Invokes focus with the scope as an argument (example runs file.cr, sets a to the result).\n\n```\nset a [ load ./file.cr, point ]\n```",
    kind: "function",
  },
  {
    name: "prepend",
    detail: "prepend …commands [ statements ]",
    documentation: "Prepends commands to each statement in a statement list.\n\n```\nprepend get [ [ x call ] [ y call ] ]\n```",
    kind: "function",
  },
  {
    name: "promise",
    detail: "promise [ function resolve reject [ … ] ]",
    documentation:
      "Returns a promise, which can be resolved or rejected later with e.g. `[ get resolve, call 4 ]`.\n\n```\npromise [ function resolve reject [ ... ] ]\n```",
    kind: "function",
  },
  {
    name: "regexp",
    detail: "regexp pattern [flags]",
    documentation: "Creates a regular expression.\n\n```\nregexp foo.*\n```",
    kind: "function",
  },
  {
    name: "run",
    detail: "run source",
    documentation: "Runs string argument as Crown code (example logs 42).\n\n```\nrun 'log 42'\n```",
    kind: "function",
  },
  {
    name: "runFile",
    detail: "runFile path",
    documentation: "Reads a file and runs it as Crown source.",
    kind: "function",
  },
  {
    name: "runJsonFile",
    detail: "runJsonFile path",
    documentation: "Loads JSON and walks it as Crown instructions.",
    kind: "function",
  },
  {
    name: "scope",
    detail: "scope",
    documentation: "Returns the current scope object (useful for exporting a module scope).",
    kind: "function",
  },
  {
    name: "set",
    detail: "set name value",
    documentation: "Sets a named variable in scope (example sets foo to 4).\n\n```\nset foo 4\n```",
    kind: "function",
  },
  {
    name: "set_raw",
    detail: "set_raw name value",
    documentation: "Like set, but stores the Crown object without unwrapping it.",
    kind: "function",
  },
  {
    name: "subtract",
    detail: "subtract …numbers",
    documentation: "Subtracts arguments from focus (example returns 5).\n\n```\nvalue 10, subtract 2 3\n```",
    kind: "function",
  },
  {
    name: "tap",
    detail: "tap",
    documentation: "Calls the current function with the scope as an argument.\n\n```\nfunction scope [ ... ], tap\n```",
    kind: "function",
  },
  {
    name: "tell",
    detail: "tell …args",
    documentation:
      "Invokes a function (example calls alert with `'Hello'`). Retains the function in focus and ignores the return value. To access the function's return value, use call instead.\n\n```\nat alert, tell Hello\n```",
    kind: "function",
  },
  {
    name: "template",
    detail: "template pattern …args",
    documentation:
      "Inserts arguments into a string given as the first argument (example returns `'Hello, Human'`).\n\n```\ntemplate 'Hello, %0' Human\n```",
    kind: "function",
  },
  {
    name: "to",
    detail: "to name",
    documentation: "Saves the current value to a variable name.\n\n```\nvalue 5, to myVar\n```",
    kind: "function",
  },
  {
    name: "true",
    detail: "true [ block ]",
    documentation:
      "Runs the associated code block if focus is truthy. With no block, sets focus to true.\n\n```\nvalue 6, > 5, true [ log Big ]\n```",
    kind: "function",
  },
  {
    name: "try",
    detail: "try [ block ] [ onError ]",
    documentation: "Tries a code block, runs error handler if an error occurs.\n\n```\ntry [ error oops ] [ log caught [ get_error ] ]\n```",
    kind: "function",
  },
  {
    name: "typeof",
    detail: "typeof",
    documentation: "Returns the type of the current value.\n\n```\nvalue 5, typeof\n```",
    kind: "function",
  },
  {
    name: "unset",
    detail: "unset name",
    documentation: "Forgets a named variable in scope.\n\n```\nunset foo\n```",
    kind: "function",
  },
  {
    name: "value",
    detail: "value literal",
    documentation: "Create a literal value (example returns 5).\n\n```\nvalue 5\n```",
    kind: "function",
  },
  {
    name: "walk",
    detail: "walk [ block ]",
    documentation: "Interpreter loop: dispatch each statement in a block as Crown commands.",
    kind: "function",
  },
  {
    name: "will",
    detail: "will …args",
    documentation:
      "Creates a function that calls current with the given arguments when invoked.\n\n```\nget myFunc, will arg1 arg2\n```",
    kind: "function",
  },
]

export const CROWN_COMMAND_NAMES = CROWN_COMMANDS.map((command) => command.name)
export const CROWN_COMMAND_SET = new Set(CROWN_COMMAND_NAMES)
