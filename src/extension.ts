import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import AdmZip from 'adm-zip';

const EXTRACT_DIR = '.bip-extracted';

export function activate(context: vscode.ExtensionContext) {

    // Command: Open BIP archive — extracts to sibling folder and opens files
    const openCmd = vscode.commands.registerCommand('bipArchive.open', async (uri?: vscode.Uri) => {
        // If no URI passed (command palette), ask user to pick a file
        if (!uri) {
            const files = await vscode.window.showOpenDialog({
                canSelectMany: false,
                filters: { 'BIP Archives': ['xdoz', 'xdmz'] }
            });
            if (!files || files.length === 0) { return; }
            uri = files[0];
        }

        const archivePath = uri.fsPath;
        const archiveName = path.basename(archivePath, path.extname(archivePath));
        const archiveDir = path.dirname(archivePath);
        const extractTo = path.join(archiveDir, EXTRACT_DIR, archiveName);

        try {
            // Extract
            const zip = new AdmZip(archivePath);
            zip.extractAllTo(extractTo, true);

            // List extracted files
            const entries = zip.getEntries();
            const fileList = entries
                .filter((e: AdmZip.IZipEntry) => !e.isDirectory)
                .map((e: AdmZip.IZipEntry) => e.entryName);

            if (fileList.length === 0) {
                vscode.window.showWarningMessage(`Archive is empty: ${archiveName}`);
                return;
            }

            // Show quick pick if multiple files, otherwise open directly
            if (fileList.length === 1) {
                const filePath = path.join(extractTo, fileList[0]);
                const doc = await vscode.workspace.openTextDocument(filePath);
                await vscode.window.showTextDocument(doc, { preview: false });
            } else {
                // Show all files as quick pick
                const items = fileList.map((f: string) => ({
                    label: path.basename(f),
                    description: f,
                    detail: `${archiveName} → ${f}`
                }));

                const picked = await vscode.window.showQuickPick(items, {
                    placeHolder: `${archiveName} — ${fileList.length} files. Pick to open (or Esc to open all)`,
                    canPickMany: true
                });

                // Open selected files, or all if escaped
                const toOpen = picked && picked.length > 0
                    ? picked.map(p => p.description!)
                    : fileList;

                for (const f of toOpen) {
                    const filePath = path.join(extractTo, f);
                    if (fs.existsSync(filePath)) {
                        const doc = await vscode.workspace.openTextDocument(filePath);
                        await vscode.window.showTextDocument(doc, { preview: false, preserveFocus: true });
                    }
                }
            }

            vscode.window.showInformationMessage(
                `Extracted ${fileList.length} file(s) from ${archiveName}`
            );

        } catch (err: any) {
            vscode.window.showErrorMessage(`Failed to open archive: ${err.message}`);
        }
    });

    // Auto-intercept: when user opens .xdoz/.xdmz as text, offer to extract
    const onOpen = vscode.workspace.onDidOpenTextDocument(async (doc) => {
        if (doc.fileName.match(/\.(xdoz|xdmz)$/i) && doc.uri.scheme === 'file') {
            const action = await vscode.window.showInformationMessage(
                `${path.basename(doc.fileName)} is a BIP archive. Extract and view contents?`,
                'Yes', 'No'
            );
            if (action === 'Yes') {
                await vscode.commands.executeCommand('bipArchive.open', doc.uri);
            }
        }
    });

    context.subscriptions.push(openCmd, onOpen);
}

export function deactivate() {}
