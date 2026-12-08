# Hybrid Block Packs

A Hybrid Block Pack (HBP) maps a Python or JavaScript library API to blocks. In the Extensions manager for that language, select a pack JSON, optionally import its translation JSON, install it and reload the editor. The desktop runtime must have access to the underlying library. Installing the block definitions alone does not install the library.

## Use a pack

Start with the [random pack](examples/random.hbp.json) and its [Russian translation](examples/random.ru.json). The [Beautiful Soup example](examples/bs4.objects.hbp.json) shows how to describe objects. Install matching packs when moving a project to another device. Keep the pack JSON with project backups.

The manager can build, update, export and remove packs. Changes to a pack's structure and removal are blocked when it is used in the current autosaved workspace. Other saved projects may still depend on the old definitions.

## Author blocks and translations

- Use positional parameters for function calls. Unconnected arguments become Python `None` or JavaScript `undefined`.
- V2 supports `function`, `constructor`, `method` and `property`. Use `receiverType` for the object a member needs and `resultType` for the type returned. V1 packs remain supported.
- The optional pack-level `startWith` array lists block IDs in the recommended order. Without it, the catalog uses known library entry points and relationships between blocks.
- Export a pack or translation template from the manager. Translation JSON can supply category, block and parameter labels. Interface language and pack translation are independent.

## Discover an API

Python discovery reads installed Python source and stub files without importing the target package. It can find explicit reexports, constructors and directly declared undecorated methods. Review signatures, especially inherited members, dynamic APIs and keyword-only parameters. JavaScript discovery reads a selected TypeScript declaration file using a restricted parser. You can also author member blocks manually.
