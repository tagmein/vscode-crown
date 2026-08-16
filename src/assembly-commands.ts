/**
 * Crown Assembly command metadata.
 * Source of truth is the `ca_cmd_*` string table in press/vm/x86_64/interpreter.cr;
 * re-sync when the VM adds commands.
 * Skip type/message strings (undefined, null, "Unknown CA command:", etc.).
 */

import { CommandInfo } from "./commands.js"

const PRIORITY = [
  "value",
  "log",
  "register_get",
  "register_set",
  "register_to",
  "label",
  "jump",
  "define",
  "invoke",
  "map_new",
  "array_new",
]

export function assemblyCommandSortText(name: string): string {
  const index = PRIORITY.indexOf(name)
  const rank = index === -1 ? 50 : index
  return `${String(rank).padStart(2, "0")}_${name}`
}

function cmd(name: string, detail: string, documentation: string): CommandInfo {
  return { name, detail, documentation, kind: "function" }
}

export const ASSEMBLY_COMMANDS: CommandInfo[] = [
  cmd("value", "value literal", "Set the current value."),
  cmd("log", "log [value]", "Log the current value or arguments."),
  cmd("print", "print", "Print the current value without a newline wrapper."),
  cmd("register_set", "register_set index value", "Write a value into a register."),
  cmd("register_get", "register_get index", "Read a register into the current value."),
  cmd("register_to", "register_to index", "Store the current value in a register."),
  cmd("add", "add n", "Add n to the current value."),
  cmd("subtract", "subtract n", "Subtract n from the current value."),
  cmd("multiply", "multiply n", "Multiply the current value by n."),
  cmd("divide", "divide n", "Divide the current value by n."),
  cmd("compare_eq", "compare_eq value", "Compare current value for equality."),
  cmd("compare_lt", "compare_lt value", "Compare whether current value is less than the argument."),
  cmd("compare_gt", "compare_gt value", "Compare whether current value is greater than the argument."),
  cmd("compare_string_eq", "compare_string_eq value", "Compare current string value for equality."),
  cmd("label", "label name", "Declare a jump target."),
  cmd("jump", "jump label", "Unconditional jump to a label."),
  cmd("jump_if", "jump_if label", "Jump to a label if the last comparison succeeded."),
  cmd("jump_if_not", "jump_if_not label", "Jump to a label if the last comparison failed."),
  cmd("define", "define name [ block ]", "Define a procedure."),
  cmd("invoke", "invoke name", "Call a defined procedure."),
  cmd("return", "return", "Return from a procedure."),
  cmd("string", "string 'text'", "Set the current value to a string."),
  cmd("string_length", "string_length", "Set current value to the length of the current string."),
  cmd("push", "push", "Push the current value onto the stack."),
  cmd("pop", "pop", "Pop the stack into the current value."),
  cmd("sys_exit", "sys_exit", "Exit the process."),
  cmd("file_read", "file_read", "Read a file into memory."),
  cmd("file_release", "file_release", "Release a file buffer."),
  cmd("map_new", "map_new", "Create a new map."),
  cmd("map_set", "map_set key", "Set a map key from the stacked value."),
  cmd("map_get", "map_get key", "Get a map value by key."),
  cmd("map_has", "map_has key", "Test whether a map has a key."),
  cmd("map_set_dynamic", "map_set_dynamic", "Set a map key using stacked key and value."),
  cmd("map_get_dynamic", "map_get_dynamic", "Get a map value using a stacked key."),
  cmd("array_new", "array_new", "Create a new array."),
  cmd("array_push", "array_push", "Push a stacked value onto an array."),
  cmd("array_get", "array_get", "Get an array element by stacked index."),
  cmd("array_length", "array_length", "Set current value to an array's length."),
  cmd("array_set", "array_set", "Set an array element."),
  cmd("tree_parse", "tree_parse", "Parse source into a tree."),
  cmd("tree_type", "tree_type", "Read the current tree node's type."),
  cmd("tree_value", "tree_value", "Read the current tree node's value."),
  cmd("tree_advance", "tree_advance", "Advance the tree cursor."),
  cmd("tree_save", "tree_save", "Save the tree cursor."),
  cmd("tree_restore", "tree_restore", "Restore the tree cursor."),
  cmd("tree_skip_block", "tree_skip_block", "Skip a nested block in the tree."),
  cmd("tree_position", "tree_position", "Read the tree cursor position."),
  cmd("tree_seek", "tree_seek", "Seek the tree cursor."),
  cmd("tree_release", "tree_release", "Release a parse tree."),
  cmd("string_compare", "string_compare value", "Compare the current string to an argument."),
  cmd("string_concat", "string_concat", "Concatenate strings."),
  cmd("string_char_at", "string_char_at", "Read a character from a string."),
  cmd("string_starts_with", "string_starts_with prefix", "Test whether a string starts with a prefix."),
  cmd("string_append_char", "string_append_char", "Append a character to a string builder."),
  cmd("string_new", "string_new", "Start a string builder."),
  cmd("string_finish", "string_finish", "Finish a string builder."),
  cmd("string_append_buf", "string_append_buf", "Append a buffer to a string builder."),
  cmd("typeof", "typeof", "Set current value to the type name of the current value."),
  cmd("to_string", "to_string", "Convert the current value to a string."),
  cmd("to_number", "to_number", "Convert the current value to a number."),
  cmd("args_count", "args_count", "Set current value to the runtime argument count."),
  cmd("args_get", "args_get", "Get a runtime argument by index."),
  cmd("run_ca_string", "run_ca_string", "Parse and run a Crown Assembly string."),
  cmd("print_newline", "print_newline", "Print a newline."),
  cmd("print_char", "print_char", "Print a character."),
  cmd("heap_alloc", "heap_alloc", "Allocate heap memory."),
  cmd("poke8", "poke8", "Write a byte to memory."),
  cmd("peek8", "peek8", "Read a byte from memory."),
  cmd("map_has_dynamic", "map_has_dynamic", "Test map membership using a stacked key."),
  cmd("map_length_entries", "map_length_entries", "Set current value to a map's entry count."),
  cmd("map_key_at", "map_key_at", "Read a map key at an index."),
  cmd("map_type_at", "map_type_at", "Read a map value type at an index."),
  cmd("map_val_at", "map_val_at", "Read a map value at an index."),
  cmd("map_delete", "map_delete", "Delete a map key."),
  cmd("map_copy", "map_copy", "Copy a map."),
  cmd("sys_getcwd", "sys_getcwd", "Get the current working directory."),
  cmd("sys_getdents", "sys_getdents", "Read directory entries."),
  cmd("sys_stat_file", "sys_stat_file", "Stat a file path."),
  cmd("sys_epoch", "sys_epoch", "Read seconds since epoch."),
  cmd("sys_date_string", "sys_date_string", "Read a local date/time string."),
  cmd("sys_local_minutes", "sys_local_minutes", "Read local minutes (0–59)."),
  cmd("string_index_of", "string_index_of needle", "Find a substring index."),
  cmd("string_ends_with", "string_ends_with suffix", "Test whether a string ends with a suffix."),
  cmd("string_slice", "string_slice", "Slice a string."),
  cmd("str_concat", "str_concat", "Concatenate two strings."),
  cmd("str_dup", "str_dup", "Duplicate a string."),
]

export const ASSEMBLY_COMMAND_NAMES = ASSEMBLY_COMMANDS.map((command) => command.name)
export const ASSEMBLY_COMMAND_SET = new Set(ASSEMBLY_COMMAND_NAMES)
