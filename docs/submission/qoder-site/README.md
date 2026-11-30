# 知几 · Qoder Sites 展示页

这是知几的静态会诊演示。公开地址是 https://zhaoy6859-svg.github.io/zhiji/ 。同一份页面也放在仓库的 `docs/index.html`，供 GitHub Pages 使用。

- 入口：`index.html`
- 资源：`assets/`
- 无外部依赖、无 API key、无真实用户数据
- 页面明确标注：静态案例展示；完整桌面端为本地 Electron + n8n

## 发布到 Qoder Sites

1. 在 Qoder 中打开本目录（`docs/submission/qoder-site`）；
2. 打开 Qoder 的 Sites 面板：交互式会话里输入 `/sites`；
3. 选择“发布/新建站点”，目录指向本文件夹，入口 `index.html`；
4. 访问策略设为 **public**；
5. 发布完成后复制生成的公开地址（通常形如 `https://xxx.qoder.zone/` 或 `https://xxx.qoder.website/`）。

如果 Qoder 桌面版没有 `/sites` 面板，可打开 Qoder CLI 交互会话后输入 `/sites`，或在会话里说：

> 将这个目录发布为 public 站点，入口是 index.html。

参考：https://docs.qoder.com/cli/sites

## 仓库

把这个目录（以及项目源码）放进 GitHub / Gitee 的 public 仓库即可。不要把以下内容放进仓库：

- `~/Library/Application Support/知几/` 下的数据库和备份
- 任何 API key / n8n 凭证
- 用户聊天记录、截图中的个人信息

## 说明

本页是作品展示，不是完整在线会诊。完整版需要 macOS Electron、本机 iztro/3meta 与本地 n8n；公开页不接真实模型。
