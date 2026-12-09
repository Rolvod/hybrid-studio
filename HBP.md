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

## Author a block's help example (desktop development build)

1. Install the pack and open a separate, empty project in its language. Build one connected stack containing the block you are explaining. Include setup, meaningful inputs and a visible effect. Run it yourself.
2. Save that visual project as `.hybrid.json`. Open Extensions, edit the installed pack and choose **Add example from project** on the import/JSON page. Choose the project and enter the target block ID from the pack.
3. Apply **Install / update**. Open **?** on the block. Help renders the author's stack in a separate read-only workspace and generates its code without executing it. Export the updated pack JSON to share the example.
4. To author directly in JSON, copy the exported project's `workspace` object to the target block's `exampleWorkspace`. Use one stack (up to 200 blocks), including its variables. Optionally provide `output` as a string describing the expected result. The downloadable Python and JavaScript templates include an example. The preview requires the block types used by the example to be installed.

A text-only example can be supplied in `example`. Help prefers a block assembly, then a text example, then a known built-in lesson. A translation can supply the text example and expected output. For other extension blocks the help window states that an example has not yet been supplied.

For AI-assisted authoring, attach the actual HBP pack and the [self-contained Pygame example](examples/pygame-clock-authoring.hbp.json). The example includes the block ID convention, built-in socket names and two complete help entries. Its reference section is also included in the desktop manager's downloadable AI template. Use the target pack's own block IDs when adapting the example.
