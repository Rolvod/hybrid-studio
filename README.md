# Hybrid Studio

## Desktop beta

Download the Windows setup executable or Linux AppImage from [GitHub Releases](https://github.com/Rolvod/hybrid-studio/releases).


**Think. Create. Don't memorize.**

An experimental desktop visual programming IDE for Python and JavaScript. Build algorithms with blocks, context-aware suggestions and intent search while inspecting and exporting real source code. The programmer remains in control of the logic.

## Current version: 0.9.9.3 — SIGMA FIX

- Python and JavaScript workspaces with independent autosaves.
- Search, context actions, socket insertion and composite actions.
- Source preview, export and local execution.
- Electron and Google Blockly; development assisted by AI, with user-led design and manual testing.

- Hybrid Block Packs (HBP): JSON extensions, localization and conservative API discovery.
- Shared OOP and scope blocks; Python decorators and variadic argument blocks.
- Context[KOE] socket previews and language-specific catalogs.

## Why Hybrid Studio exists

The project grew out of [Hybrid Code Helper](https://github.com/Rolvod/hybrid-code-helper), an earlier VS Code extension built around a simple observation: knowing what a program should do is not the same as remembering the name of every API function.

The original idea came from experimenting with Godot and then moving to Stencyl, where a visual catalog made actions discoverable without memorizing their names. Hybrid Code Helper brought that discoverability into a text editor through searchable function menus and snippets. Hybrid Studio takes the idea further with a dedicated visual workspace, real source-code generation and context-aware block composition.

The goal is not to replace programming or generate entire applications for the user. It is to reduce the friction between an idea and its implementation while leaving algorithmic decisions to the programmer. The JSON menus of the original extension also inspired Hybrid Block Packs.

## Pocket Edition

**Hybrid Studio: Pocket Edition (HSPE)** is a separate experimental Android project with a touch-first interface, Python and JavaScript execution, and project exchange with the desktop edition. Its 0.6 update, **THANK YOU HS!**, brings shared desktop OOP, scope, context and HBP modules to mobile. The APK build has succeeded; the new mobile features are still undergoing device testing. Mobile runtime and library compatibility are more limited than on desktop.

*Think. Create. Don't memorize. Anywhere.*

## Getting started

Install Node.js 24 LTS and Python 3. On Linux x86_64 use `bash install-linux.sh`, then `npm start`. On other platforms try `npm install` and `npm start` (not fully tested). Do not run as root. Export project backups before upgrading. Run only trusted code: execution is not sandboxed.

`npm test` checks context rules, scope bindings, HBP, OOP, semantic ranking and Python argument generation without launching Electron. `node sigma-test.cjs` additionally exercises the Electron renderer, workspace serialization, history, toolbox navigation and basic execution in both languages. Manual usability testing is still necessary.

See [CHANGELOG](CHANGELOG.md), [ROADMAP](ROADMAP.md), [manifesto](MANIFESTO.md), [Russian documentation](README.ru.md), and [original archive notes](HISTORY-ORIGINAL.md).

## History and license

Tags v0.1.0 through v0.8.1 preserve 17 archived snapshots. Commit dates are import dates, not original release dates. MIT applies to project-owned code; third-party components retain their own licenses. Historical snapshots may contain outdated dependencies; use the current version for testing.
