# Hybrid Studio 0.12.0-beta.1 · Block Atlas

Build Python, JavaScript and Lua programs with blocks, inspect their source and run them locally. Open block help with **?** to compare an assembly with the code it generates. Press **Ctrl+Space** for suggestions at the current socket.

## Install

Choose an asset on the [release page](https://github.com/Rolvod/hybrid-studio/releases/tag/v0.12.0-beta.1).

| System | Download and install |
| --- | --- |
| Windows x64 | Open the Hybrid-Studio-Setup executable. |
| Linux Mint or Ubuntu x64 | Open the .deb in the package installer. Start Hybrid Studio from the applications menu. |
| Portable Linux x64 | Download the AppImage, allow execution in file properties and open it. |

Close the editor before upgrading. The installers include JavaScript and Lua. Install Python 3 to run Python programs.

## Interface and extensions

Choose Russian, English or Kazakh from the top bar. Translation coverage varies for hints and blocks. Each extension uses its own JSON translation independently of the interface language. See [Hybrid Block Packs](HBP.md).

## Why Hybrid Studio exists

The project grew out of [Hybrid Code Helper](https://github.com/Rolvod/hybrid-code-helper), an earlier VS Code extension built around a simple observation: knowing what a program should do is not the same as remembering the name of every API function.

The original idea came from experimenting with Godot and then moving to Stencyl, where a visual catalog made actions discoverable without memorizing their names. Hybrid Code Helper brought that discoverability into a text editor through searchable function menus and snippets. Hybrid Studio takes the idea further with a dedicated visual workspace, real source-code generation and context-aware block composition.

The goal is not to replace programming or generate entire applications for the user. It is to reduce the friction between an idea and its implementation while leaving algorithmic decisions to the programmer. The JSON menus of the original extension also inspired Hybrid Block Packs.

## Pocket Edition

[Hybrid Studio Pocket Edition](https://github.com/Rolvod/hybrid-studio-mobile) is the Android editor for Python and JavaScript. HSPE 0.7.8 supports touch editing, block examples and project exchange with desktop.

## Run from source

Use the lua-amateura branch with Node.js 24. Run `npm ci`, then `npm start`. Run `npm test` to check generators and context rules. Execute only trusted programs. See the [changelog](CHANGELOG.md), [roadmap](ROADMAP.md), [project history](HISTORY-ORIGINAL.md) and [Russian README](README.ru.md).

Hybrid Studio is built with Electron and Blockly. Project-owned code is distributed under the MIT license.
