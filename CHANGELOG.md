# Desktop changelog

## 0.12.0-beta.2 — Block Atlas

- Restored toolbox category icons in English and Kazakh. Localized editor actions, project empty states, context search, autosave, diagnostics and canvas controls.

## 0.12.0-beta.1 — Block Atlas

- Desktop block help pairs an example assembly with generated source. Context suggestions and ordered HBP catalogs help users choose their next block.
- Added English and Kazakh interface choices alongside Russian. HBP translations follow the JSON selected for the extension.
- Python, JavaScript and Lua windows show the same release name and package version.
- Windows x64 Setup, Linux x64 AppImage and a Debian package for Linux Mint and Ubuntu.

## 0.11.3-beta.1

- Packaged the desktop beta for Windows and Linux with bundled Lua and a Python interpreter selection dialog.

## 0.11.2.2 — CONTEXT[KOE] POLISH

- Reuse shared Blockly previews for Lua context choices; dark socket selector, readable socket labels, keyboard navigation and contextual row metadata.

## 0.11.2.1 — CONTEXT[KOE] EQUALITY

- Socket plus markers, targeted picker, compatible automatic search insertion and native Blockly variable-length table constructor. Legacy three-slot tables remain loadable.

## 0.11.2 — CONTEXT[KOE] TRINITY

- Lua context picker suggests visible variables, enclosing function arguments, loop bindings, named function calls and table operations. Filter socket shapes and checks, group insertions for undo, roll back failed insertions. Add Russian/English search aliases.
- Initial lexical/type heuristics; not full Lua semantic analysis.

## 0.11.1.1 — VISUAL UNITY

- Match Lua Blockly renderer (Geras), Classic theme component settings and workspace movement to the JavaScript editor. Add missing category colours. Preserve Lua's one-based indexing and existing block definitions.

## 0.11.1 — FROM LUA WITH LÖVE

- Readable Lua variable names, local declarations, functions, table operations, iteration, standard library blocks and require.
- Lua executable fallback and language-aware project labels.

## 0.11.0.2 — VARIABLE FIX

- Connect Lua Blockly prompt, confirmation and alert dialogs to the existing Electron IPC dialogs before workspace initialization.

## 0.11.0.1 — LUA AWAKENING

- Reuse the desktop JavaScript shell, dark Blockly theme, SVG controls, persistent splitters, basic block search and project file handling for Lua. Lua semantic imports and HBP remain pending.

## 0.11 — LUA AMATEURA (experimental)

- Standalone Lua editor, basic blocks, generator, save/export and external Lua runtime. Project integration, HBP and semantic context pending.

## 0.10.5.1 — MORE SPACE

- Resizable explorer, source panel and terminal with persistent layout, keyboard resizing and double-click reset.
- Compact context toolbar and automatic Blockly canvas resize.

## 0.10.5 — NEW FACE

- Group file and edit actions in compact menus; retain original action IDs.
- Collapsible terminal, compact tabs, categorized HBP manager with four pages.

## 0.10.4 — FEELS LIKE HOME

- Filter project files by name or relative path.
- Refresh open text previews and save active visual files before refreshing.
- Ignore superseded asynchronous symbol index results.
- Add file-filter Electron regression checks on both languages and operating systems.

## 0.10.3.1 — DEEP FIX

- Synchronize editor visibility and disabled controls after drawing a restored project, including empty sessions.

## 0.10.3 — KNOW YOUR PLACE

- Index visual module declarations and expose explicitly imported classes and functions to semantic and OOP context.
- Suggest imported constructors, methods and properties without executing modules.
- CommonJS indexing respects explicit export blocks.

## 0.10.2.2 — SIMPLIFICATION

- Display visual sidecars as source filenames and hide matching generated source entries in the current language.
- Accept source-style names when creating visual files; preserve legacy sidecars on disk.
- Suggest imported class/function names from visual metadata; remember generated source content to avoid repeated overwrite prompts.

## 0.10.2.1 — NO GHOSTS

- Empty project editor instead of permanent draft tab; disable run without visual document.
- Explicit Python and CommonJS direct-entry guard blocks.

## 0.10.2 — LET'S CONNECT

- Local module import blocks and CommonJS export block.
- Project module picker, build visual files into sibling source files with overwrite confirmation, run active generated file.

## 0.10.1.1 — WELCOME BACK

- Remember last project root in Electron user data.
- Restore per-language tabs, active document and expanded folders.
- Store draft separately from visual files; skip missing files on restore.

## 0.10.1 — MY FILES

- Visual file tabs, independent workspace snapshots, periodic save and explicit save.
- Create visual files and folders; read-only text preview; export sibling source with overwrite confirmation.
- Root-relative file operations with traversal and symlink checks.

## 0.10 — WHERE AM I?

- Open a project folder, browse a bounded directory tree, refresh or close it.
- Run Python and JavaScript with the selected folder as cwd.
- Folder selection survives language navigation in the same window; no file editing yet.

## 0.9.9.6 — CLEAN CODE

- Conservative removal of redundant Python initializers after simple class declarations and safe constructor calls.

## 0.9.9.5 — HUMANIZATION

- UTF-8 Python subprocess I/O and streaming decoding.
- Prioritize known constructors in untyped value context; show parameter names in call preview.
- Unicode and constructor priority regression tests.

# Changelog

Restored archive snapshots, not original release dates.

| Version | Main change |
|---|---|
| 0.9.9.1 | Empty favorites/recent flyout safeguards |
| 0.9.9 | FINAL UNION: documentation, version alignment, project load validation and rollback |
| 0.9.8 | JAVASCRIPT EQUALITY: catalog and interface parity |
| 0.9.7.2 | Python argument socket hotfix |
| 0.9.7.1 | Keyword and unpacking blocks, regression tests |
| 0.9.7 | Python decorators and variadic signatures |
| 0.9.6 | Stabilization and regression suite |
| 0.9.5.x | HBP objects, context rules, bindings and visual previews |
| 0.9.4.x | OOP, semantic ranking and local scopes |
| 0.9.3 | HBP localization |
| 0.9.2.x | Static API discovery |
| 0.9.1.x | Pack manager, builder and templates |
| 0.9 | HBP engine |
| 0.8.1 | JavaScript context actions, editing tools and numeric sort |
| 0.8.0 | JavaScript language mode |
| 0.7.1 | Intent search improvements |
| 0.7.0 | Deep Context, structure and editing tools |
| 0.6.0 | Context[KOE] First, type heuristics and context actions |
| 0.5.1 | Socket action popup fix |
| 0.5.0 | Smart Workflow |
| 0.4.2 | Function result block |
| 0.4.1 | Interface icon changes |
| 0.4.0 | Catalog, favorites and recent actions |
| 0.3.1 | Separate Electron input dialogs |
| 0.3.0 | Expanded Python operations |
| 0.2.3 | Local variable blocks |
| 0.2.2 | Dialog focus changes |
| 0.2.1 | Variable dialog changes |
| 0.2.0 | Blockly editor |
| 0.1.0 | Initial custom visual editor |
