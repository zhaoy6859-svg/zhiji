# 知几 1.0 桌面端

这是成品的桌面端。入口是 `app/chat.html`。

- 紫微、奇门由本机 `lab/chart-core.js`（iztro + 3meta）起盘。
- 生成必须经过本机 n8n 的 `/webhook/zhiji-speak`。n8n 不在就明确失败，不会改走本地模型。
- 会话、命主、工作区、提醒记在本机 SQLite。出生信息和聊天记录不进仓库。

## 启动

### 1. 会诊网关

```bash
cd n8n
docker compose up -d
```

打开 http://127.0.0.1:5678 ，第一次创建 owner 账号。导入 `n8n/workflow-zhiji-speak.json`，在智谱节点填上你自己的凭证并激活。地址：

```text
http://127.0.0.1:5678/webhook/zhiji-speak
```

n8n 只监听本机。不要把 5678 暴露到公网。旧的 `/webhook/zhiji-consult` 只留给 `lab/`。

### 2. 桌面端

在仓库根目录：

```bash
pnpm install
pnpm start
```

Electron 二进制下载慢时：

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ pnpm install
```

## 打包

macOS：先退出已经打开的知几，再执行

```bash
scripts/build-macos-app.sh /path/to/Electron.app
```

默认装到 `/Applications/知几.app`。换位置：

```bash
INSTALL_DIR="$HOME/Applications" scripts/build-macos-app.sh /path/to/Electron.app
```

Windows：

```bash
pnpm dist:win
```

安装包在 `release/`。系统通知和密钥存储在 Windows 与 macOS 上行为不同，改到这些功能时两边都要试。

## 这一版桌面端

- 打开后是知几这一席。欢迎语是：「我是知几。观事之微，方可问吉凶。……」
- 可以新建项目，也可以建群，再请紫微、奇门加入。紫微和奇门不预先占着侧栏。
- 工作区绑定一个你选的本地文件夹。文件只在你引用之后才进入这一问。没有工作区时，发消息会在本机建一个默认工作区。
- 消息下可以开讨论串，点「让知几接这条」会带着这条讨论和当前工作区继续写。
- 提醒可以记生日、纪念日、考试和约定，支持每年、每 N 天，以及提前几天。到点在这台电脑上通知一次。
- 侧栏还有资料库和知识库，内容留在本机。

工作区与讨论串的范围见 [docs/design/P0-workspace-thread.md](docs/design/P0-workspace-thread.md)。

## 边界

- 会诊仍可能说错。依据面板用来核对盘面，不等于已经做过事实校验。
- 时辰不详时，分辨率会下降，不能当成精确命盘。
- 不做医疗、法律、投资或生死断言。
