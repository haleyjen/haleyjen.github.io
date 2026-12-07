
## 常用快捷键（Mac）

| 快捷键          | 功能                                                   |
| --------------- | ------------------------------------------------------ |
| `⌘ + S`         | 保存文件                                               |
| `⌘ + P`         | 快速搜索并打开文件                                     |
| `⌘ + Shift + P` | 打开命令面板（Preferences: Open User Settings (JSON)） |
| `⌘ + F`         | 当前文章内搜索                                         |
| `⌘ + H`         | 查找并替换                                             |
| `⌘ + Shift + F` | 全部文件搜索                                           |
| `⌘ + B`         | 隐藏或显示左侧文件栏                                   |
| `⌘ + J`         | 隐藏或显示底部面板                                     |
| `⌘ + W`         | 关闭当前文件                                           |
| `⌘ + Shift + V` | Markdown 渲染预览                                      |
| `Option + Z`    | 切换自动换行                                           |
| `Control + `` ` | 打开或关闭终端                                         |

## 推荐的 JSON 设置

按 `⌘ + Shift + P`，搜索 `Open User Settings (JSON)`。

下面这套配置比较适合纯文字写作：关闭动画、自动保存、自动换行、隐藏多余元素。

```
{
    "editor.fontSize": 13,
    "editor.lineHeight": 28,
    "editor.wordWrap": "on",
    "editor.minimap.enabled": false,
    "editor.lineNumbers": "off",
    "editor.cursorSmoothCaretAnimation": "off",
    "editor.cursorBlinking": "solid",
    "editor.smoothScrolling": false,
    "editor.renderLineHighlight": "none",
    "editor.stickyScroll.enabled": false,
    "editor.suggestOnTriggerCharacters": false,
    "editor.quickSuggestions": false,
    "editor.scrollBeyondLastLine": false,
    "files.autoSave": "afterDelay",
    "files.autoSaveDelay": 1000,
    "workbench.reduceMotion": "on"
}
```

如果你还需要使用 VS Code 编程，建议将关闭代码提示的两项仅针对 Markdown 设置，否则也会影响编程。

## GitHub 快速上传

直接在 VS Code 内置终端执行：

```
git add . && git commit -m "更新博客" && git push
```

这样就不需要在多个软件之间来回切换了。

## 为什么推荐直接修改 JSON？

因为 JSON 配置具有可复制、可备份、可迁移的特点。以后即使更换电脑，也可以直接复制配置，而不需要重新逐项设置。

对于日常写作，我认为最值得掌握的是 `⌘ + P`、`⌘ + Shift + F`、`Option + Z` 和自动保存。这几个功能使用频率非常高。