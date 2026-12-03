# 知几 1.0 静态演示

这是成品的公开演示，地址是 https://zhaoy6859-svg.github.io/zhiji/ 。GitHub Pages 使用的是仓库里的 `docs/index.html`。本目录是同一份页面，资源在 `assets/`。

- 入口：`index.html`
- 资源：`assets/`
- 无外部依赖、无 API key、无真实用户数据
- 页面明确标注：静态案例；不接模型，不接收出生信息。桌面端从源码运行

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

源码已经在 https://github.com/zhaoy6859-svg/zhiji 。不要把以下内容放进仓库：

- `~/Library/Application Support/知几/` 下的数据库和备份
- 任何 API key / n8n 凭证
- 用户聊天记录、截图中的个人信息

## 说明

本页是静态演示，不接模型，不上传出生信息。桌面端在本机起盘。模型是可选项：LM Studio、你自己的 API，或本机 n8n。都没有时，桌面端只列出盘面事实。
