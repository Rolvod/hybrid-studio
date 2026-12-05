# Hybrid Block Packs v1 (experimental)

Open Extensions in the matching language, select a JSON pack, optionally paste the separate translation JSON, then install and reload. See examples/random.hbp.json and examples/random.ru.json. Packs are stored locally per language. Install matching packs before opening projects on another machine. Python imports are generated automatically; JavaScript supports simple CommonJS module names. Only positional function calls are supported. Missing inputs become None/undefined. No automatic API discovery, dependency installation, package removal or project embedding yet. Only install trusted packs and libraries; generated programs execute when Run is pressed.

## 0.9.1 manager
Install, update, export and remove packs; import translations independently; build positional call blocks with the form. Structural updates and removal are blocked when the current autosaved workspace contains the pack. Other saved projects are not scanned; retain matching JSON backups. Reload is required. No automatic API discovery yet.

### Template downloads
The manager exports a language-specific valid example pack with an optional `_guide` containing supported types, constraints and localization example for AI-assisted authoring. The guide is ignored by the generator. A separate translation template is also available. The parameter form shows an inline example.

## 0.9.2 discovery
Python reads installed .py/.pyi source without importing the target. Native modules, reexports, decorators, async functions, variadic signatures and required keyword-only parameters are not supported. JavaScript reads a user-selected .d.ts file with a restricted line-based parser, not a complete TypeScript compiler. Only required positional arguments are generated. Review generated JSON before installation; discovery does not install dependencies.

## 0.9.2.1
Python discovery adds distribution aliases, common Linux paths, explicit reexports, constructors with explicit positional signatures and required/full positional variants. Variadic and keyword-only arguments are omitted rather than represented as sockets. Methods and decorators remain unsupported. No target package import during scanning.

## 0.9.3 INTERNATIONALISM
Optional localization `_meta: {name, description}` controls category display. Translation templates cover every block and parameter. Save translation independently of installed pack. Original-name mode preserves translated search keywords. No automatic machine translation; use an external translator or edit JSON. Existing block IDs and generated calls remain unchanged.

## HBP v2 objects
See examples/bs4.objects.hbp.json. Optional kind: constructor, method, property, function. receiverType is the qualified class for member blocks; resultType is the qualified result class. Existing v1 packs remain accepted. Python static discovery includes directly declared undecorated methods; inheritance and dynamic APIs are not inferred. JS member packs can be authored manually.
