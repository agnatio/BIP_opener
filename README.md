# BIP Archive Viewer

VS Code extension to view contents of Oracle BI Publisher `.xdoz` and `.xdmz` archive files.

These files are standard ZIP archives containing XML data models, report templates, and related assets. This extension extracts them in place so you can browse and edit the contents directly.

## Features

- **Right-click** any `.xdoz`/`.xdmz` file in Explorer → **"BIP: Open Archive"**
- **Command Palette** (`Ctrl+Shift+P`) → **"BIP: Open Archive"**
- **Auto-detect** — opening an archive as text prompts to extract
- Multi-file archives show a file picker
- Extracts to a `.bip-extracted/` folder next to the archive

## Screenshots

### Right-click context menu
![Right-click on .xdmz file showing BIP: Open Archive](screenshots/context-menu.png)

### File picker for multi-file archives
![Quick pick showing 4 files inside a data model archive](screenshots/file-picker.png)

### Extracted files in Explorer
![.bip-extracted folder with data model contents](screenshots/extracted-folder.png)

### Extracted content open in editor
![All files opened in tabs with XML data model visible](screenshots/extracted-content.png)

## Install

Download the `.vsix` from [Releases](../../releases), then:

```
code --install-extension bip-archive-viewer-0.1.0.vsix
```

Or in VS Code: Extensions sidebar → `···` → **Install from VSIX...**

## Build from source

```bash
npm install
npm run compile
npx @vscode/vsce package --allow-missing-repository
```
