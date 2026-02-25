# Simple Notes

轻量级笔记插件，在 VS Code 中快速创建和管理 Markdown 笔记。

## 功能

- **Note: New Note** - 在工作区 `.notes` 文件夹中创建当天日期的笔记（如 `2025-02-25.md`）
- **Note: Open Notes** - 在文件资源管理器中定位并展开 `.notes` 文件夹

## 使用方法

1. 打开一个工作区文件夹
2. 按 `Ctrl+Shift+P`（Mac: `Cmd+Shift+P`）打开命令面板
3. 输入 `Note: New Note` 创建新笔记，或 `Note: Open Notes` 打开笔记目录

## 笔记存储

笔记保存在工作区根目录下的 `.notes` 文件夹中，建议将 `.notes` 加入版本控制以便备份和同步。

## 发布

```bash
npm install -g @vscode/vsce
vsce package
vsce publish
```
