# Hybrid Block Packs v1 (experimental)

Open Extensions in the matching language, select a JSON pack, optionally paste the separate translation JSON, then install and reload. See examples/random.hbp.json and examples/random.ru.json. Packs are stored locally per language. Install matching packs before opening projects on another machine. Python imports are generated automatically; JavaScript supports simple CommonJS module names. Only positional function calls are supported. Missing inputs become None/undefined. No automatic API discovery, dependency installation, package removal or project embedding yet. Only install trusted packs and libraries; generated programs execute when Run is pressed.

## 0.9.1 manager
Install, update, export and remove packs; import translations independently; build positional call blocks with the form. Structural updates and removal are blocked when the current autosaved workspace contains the pack. Other saved projects are not scanned; retain matching JSON backups. Reload is required. No automatic API discovery yet.
