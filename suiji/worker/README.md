# 随记 · GitHub 登录

生产地址为 https://suiji-login.haley22048.workers.dev 。服务只处理本站所有者的 GitHub App 授权和续期。浏览器负责解密和直接读写私库中的随记。

## 运维

- Cloudflare Workers 使用独立的 D1 绑定 CONFIG，存放一份私有 GitHub App 配置，包括应用密钥。不公开数据库或记录登录请求。服务不保存用户访问凭据、随记密码或备忘。请限制 Cloudflare 管理员权限。
- 生产脚本通过 Cloudflare 控制台直接部署，未授权 Cloudflare 读取 GitHub 仓库。修改 worker.mjs 后需同步发布到正确的生产 Worker。其他域名的请求会被拒绝。正式登录流程始终从随记网页开始。
- 运行 node --test test.mjs 可用内存数据库和模拟 GitHub 响应检查注册、授权、续期与拒绝访问的情形。
