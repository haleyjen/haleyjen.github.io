# 随记 · GitHub 登录

该 Worker 只处理本站所有者的 GitHub App 授权。备忘的读取、解密和写入均由随记网页直接完成。这个项目应独立部署在自己的 Cloudflare Workers Free 账号中，保持仓库为私有，只允许已信任的管理员修改部署。

[部署到 Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/haleyjen/haleyjen.github.io/tree/main/suiji/worker)

只需要 Workers 和一个名为 CONFIG 的 D1 绑定。D1 保存一份应用配置，包括 OAuth 应用密钥。不要公开 D1、导出配置或记录请求内容。服务不保存 GitHub 用户令牌、随记密码或备忘。无需在网页中填写任何密钥。

启用前先由站点维护者确认实际的 workers.dev 域名与 /auth/status 响应，并将域名固定到随记网页。首次从随记打开登录时，确认创建个人 GitHub App，选择 Only select repositories，仅授权已有随记的一个私库。Contents 读写权限覆盖所选仓库的文件。GitHub 账号和私有状态检查通过后，浏览器才会读取加密文件。

运行 node --test test.mjs 可以使用内存数据库和模拟 GitHub 响应检查注册、授权、续期与拒绝访问的情形。
