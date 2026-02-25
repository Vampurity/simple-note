import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { NotesViewProvider } from './notesView';

const NOTES_FOLDER = '.notes';

function getNotesDir(): string | undefined {
  const workspaceFolders = vscode.workspace.workspaceFolders;
  if (!workspaceFolders || workspaceFolders.length === 0) {
    return undefined;
  }
  return path.join(workspaceFolders[0].uri.fsPath, NOTES_FOLDER);
}

function ensureNotesDir(): string | undefined {
  const notesDir = getNotesDir();
  if (!notesDir) {
    vscode.window.showErrorMessage('请先打开一个工作区文件夹');
    return undefined;
  }

  if (!fs.existsSync(notesDir)) {
    fs.mkdirSync(notesDir, { recursive: true });
  }

  return notesDir;
}

function getDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getNoteTemplate(): string {
  const date = getDateString();
  return `# ${date}\n\n`;
}

export function activate(context: vscode.ExtensionContext) {
  const viewProvider = new NotesViewProvider(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(NotesViewProvider.viewType, viewProvider)
  );

  const newNoteCmd = vscode.commands.registerCommand('simpleNotes.newNote', async () => {
    const notesDir = ensureNotesDir();
    if (!notesDir) return;

    const dateStr = getDateString();
    let fileName = `${dateStr}.md`;
    let filePath = path.join(notesDir, fileName);

    // 如果当天笔记已存在，添加序号
    if (fs.existsSync(filePath)) {
      let counter = 1;
      do {
        fileName = `${dateStr}-${counter}.md`;
        filePath = path.join(notesDir, fileName);
        counter++;
      } while (fs.existsSync(filePath));
    }

    fs.writeFileSync(filePath, getNoteTemplate(), 'utf-8');
    const textDoc = await vscode.workspace.openTextDocument(filePath);
    await vscode.window.showTextDocument(textDoc);

    vscode.window.showInformationMessage(`已创建笔记: ${fileName}`);
  });

  const openNotesCmd = vscode.commands.registerCommand('simpleNotes.openNotes', async () => {
    const notesDir = ensureNotesDir();
    if (!notesDir) return;

    const uri = vscode.Uri.file(notesDir);
    await vscode.commands.executeCommand('revealInExplorer', uri);
  });

  const deleteAllNotesCmd = vscode.commands.registerCommand('simpleNotes.deleteAllNotes', async () => {
    const notesDir = ensureNotesDir();
    if (!notesDir) return;

    const files = fs.readdirSync(notesDir).filter((f) => f.endsWith('.md'));
    if (files.length === 0) {
      vscode.window.showInformationMessage('当前没有笔记');
      return;
    }

    const confirm = await vscode.window.showWarningMessage(
      `确定要删除全部 ${files.length} 个笔记吗？此操作不可恢复。`,
      { modal: true },
      '删除',
      '取消'
    );

    if (confirm !== '删除') return;

    for (const file of files) {
      fs.unlinkSync(path.join(notesDir, file));
    }
    vscode.window.showInformationMessage(`已删除 ${files.length} 个笔记`);
  });

  context.subscriptions.push(newNoteCmd, openNotesCmd, deleteAllNotesCmd);
}

export function deactivate() {}
