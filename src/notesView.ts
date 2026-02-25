import * as vscode from 'vscode';

export class NotesViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'simpleNotes.view';

  constructor(private readonly _extensionUri: vscode.Uri) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri],
    };

    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    webviewView.webview.onDidReceiveMessage((data) => {
      switch (data.type) {
        case 'newNote':
          vscode.commands.executeCommand('simpleNotes.newNote');
          break;
        case 'openNotes':
          vscode.commands.executeCommand('simpleNotes.openNotes');
          break;
        case 'deleteAllNotes':
          vscode.commands.executeCommand('simpleNotes.deleteAllNotes');
          break;
      }
    });
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Simple Notes</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: var(--vscode-font-family);
      font-size: 13px;
      color: var(--vscode-foreground);
      background: var(--vscode-editor-background);
    }
    .header {
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--vscode-widget-border);
    }
    .header h2 {
      margin: 0 0 8px 0;
      font-size: 16px;
      font-weight: 600;
    }
    .header p {
      margin: 0;
      color: var(--vscode-descriptionForeground);
      font-size: 12px;
    }
    .btn-group {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      width: 100%;
      padding: 12px 16px;
      margin: 0;
      border: 1px solid transparent;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: inherit;
      text-align: left;
    }
    .btn:hover {
      transform: translateY(-1px);
    }
    .btn:active {
      transform: translateY(0);
    }
    .btn-primary {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border-color: var(--vscode-button-background);
    }
    .btn-primary:hover {
      background: var(--vscode-button-hoverBackground);
      border-color: var(--vscode-button-hoverBackground);
    }
    .btn-secondary {
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      border-color: var(--vscode-button-secondaryBackground);
    }
    .btn-secondary:hover {
      background: var(--vscode-button-secondaryHoverBackground);
      border-color: var(--vscode-button-secondaryHoverBackground);
    }
    .btn-danger {
      background: transparent;
      color: var(--vscode-errorForeground);
      border-color: var(--vscode-errorForeground);
    }
    .btn-danger:hover {
      background: var(--vscode-inputValidation-errorBackground);
    }
    .btn-icon {
      font-size: 18px;
      line-height: 1;
      opacity: 0.95;
    }
    .tip {
      margin-top: 20px;
      padding: 10px;
      font-size: 12px;
      color: var(--vscode-descriptionForeground);
      background: var(--vscode-textBlockQuote-background);
      border-left: 3px solid var(--vscode-focusBorder);
      border-radius: 4px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h2>📝 Simple Notes</h2>
    <p>快速创建和管理 Markdown 笔记</p>
  </div>
  <div class="btn-group">
    <button class="btn btn-primary" id="btnNew">
      <span class="btn-icon">✏️</span>
      <span>新建笔记</span>
    </button>
    <button class="btn btn-secondary" id="btnOpen">
      <span class="btn-icon">📂</span>
      <span>打开笔记目录</span>
    </button>
    <button class="btn btn-danger" id="btnDelete">
      <span class="btn-icon">🗑</span>
      <span>删除所有笔记</span>
    </button>
  </div>
  <div class="tip">
    笔记保存在工作区 <code>.notes</code> 文件夹中
  </div>
  <script>
    const vscode = acquireVsCodeApi();
    document.getElementById('btnNew').onclick = () => vscode.postMessage({ type: 'newNote' });
    document.getElementById('btnOpen').onclick = () => vscode.postMessage({ type: 'openNotes' });
    document.getElementById('btnDelete').onclick = () => vscode.postMessage({ type: 'deleteAllNotes' });
  </script>
</body>
</html>`;
  }
}
