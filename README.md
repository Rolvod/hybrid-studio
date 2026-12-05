# Hybrid Studio

**Think. Create. Don't memorize.**

An experimental desktop visual programming IDE for Python and JavaScript. Build algorithms with blocks, context-aware suggestions and intent search while inspecting and exporting real source code. The programmer remains in control of the logic.

## Current version: 0.9.9 — FINAL UNION

- Python and JavaScript workspaces with independent autosaves.
- Search, context actions, socket insertion and composite actions.
- Source preview, export and local execution.
- Electron and Google Blockly; development assisted by AI, with user-led design and manual testing.

- Hybrid Block Packs (HBP): JSON extensions, localization and conservative API discovery.
- Shared OOP and scope blocks; Python decorators and variadic argument blocks.
- Context[KOE] socket previews and language-specific catalogs.

## Getting started

Install Node.js 24 LTS and Python 3. On Linux x86_64 use `bash install-linux.sh`, then `npm start`. On other platforms try `npm install` and `npm start` (not fully tested). Do not run as root. Export project backups before upgrading. Run only trusted code: execution is not sandboxed.

`npm test` checks context rules, scope bindings, HBP, OOP, semantic ranking and Python argument generation without launching Electron. GUI testing remains manual.

See [CHANGELOG](CHANGELOG.md), [ROADMAP](ROADMAP.md), [manifesto](MANIFESTO.md), [Russian documentation](README.ru.md), and [original archive notes](HISTORY-ORIGINAL.md).

## History and license

Tags v0.1.0 through v0.8.1 preserve 17 archived snapshots. Commit dates are import dates, not original release dates. MIT applies to project-owned code; third-party components retain their own licenses. Historical snapshots may contain outdated dependencies; use the current version for testing.
