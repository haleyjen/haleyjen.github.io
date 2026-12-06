# 网站使用说明

1. 创建公开 GitHub 仓库，推荐命名为 用户名.github.io。
2. 将本目录内所有文件（包括隐藏的 .github）上传至仓库根目录。Mac 使用 Command+Shift+. 显示隐藏文件，推荐 GitHub Desktop 上传。
3. Settings → Pages → Source → GitHub Actions。进入 Actions，手动运行 Deploy blog（若首次自动部署失败）。
4. 以后只需上传 Markdown 文件至 posts 文件夹，自动更新首页、搜索索引、文章目录。

文章文件名建议使用 2026-12-06-my-article.md。可选的文章头部格式：

```yaml
---
title: 文章标题
date: 2026-12-06
---
```

没有头部时使用首个一级标题或文件名作为标题，文件名日期作为日期。使用 ## 和 ### 自动生成目录。图片放在根目录 images 文件夹，文章中使用 ![说明](images/example.png)。删除示例文章即可。数学公式使用 $...$ 或 $$...$$。本地预览需要 Node.js 22，运行 npm install 和 npm run build，然后用 HTTP 服务器打开 dist。无需本地环境即可通过 GitHub Actions 部署。

## 修改或删除文章

在 GitHub 的 posts 文件夹打开文章，点击编辑按钮修改，或通过文件菜单删除，提交更改后等待自动部署。

## 阅读与搜索

点击顶部网站名称返回首页。点击搜索图标查找全文。阅读文章时点击顶部目录按钮展开或隐藏章节目录。
