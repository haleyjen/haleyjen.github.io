# 净页 · PDF 工具箱

**[直接打开网页版](https://haleyjen.github.io/jingye/)**

无需登录。PDF 的预览、去水印、合并和提取都在本机浏览器中完成。

- **去水印**　先预览再导出。框选截取默认对当前文件全部页面应用「外围留白」，可改为单页或指定页码。
- **合并**　选中文件、调整顺序后合并。需要保留原件时请取消「合并后删除原件」。
- **提取**　在页面网格或左侧目录中选择需要的页面，导出 PDF。

建议使用新版 Chrome 或 Edge。处理完先保存文件，再关闭或刷新网页。

## 构建与测试

本分支单独维护净页。运行 `node build.mjs` 在 dist 目录生成网页，使用 Node.js 22。自动化测试使用 Chrome、Playwright 和 Poppler 检查导出的 PDF。执行 `node check-public.mjs` 可核对正式网址返回的网页是否与构建结果一致。


## 发布

正式版由 GitHub Pages 提供。先在 `jingye-public` 分支完成测试，再将主分支 Pages 工作流中的 `JINGYE_REF` 更新为通过验证的提交，并在提交信息中加入 `[jingye-web]`。工作流将应用发布至 `/jingye/`，再用新的 Chrome 会话核对正式网页和 PDF 导出结果。
