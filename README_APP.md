# 知几 1.0 桌面端

这是成品的桌面端。入口是 `app/chat.html`。仓库介绍在 [README.md](README.md)。

- 紫微、奇门由本机 `lab/chart-core.js`（iztro + 3meta）起盘。
- 会话、命主、工作区、提醒记在本机 SQLite。出生信息和聊天记录不进仓库。
- 写成一段判断需要模型。没有模型时，有盘面就只复述本机事实，并写明没有调用模型。

## 启动

需要 Node.js 22。在仓库根目录：

```bash
pnpm install
pnpm start
```

只用 npm 时：

```bash
npm install
npx electron .
```

`pnpm install` / `npm install` 会下载 Electron。Electron 二进制下载慢时：

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ pnpm install
```

GitHub Release [v1.0.0](https://github.com/zhaoy6859-svg/zhiji/releases/tag/v1.0.0) 没有附安装包。上面这条是目前能在一台新机器上打开桌面端的路径。

打开后留下称呼。第一次问需要起盘的事时，填写命主：公历日期、时辰（确切、模糊时段，或时辰不详）、性别。盘在本机算完。

## 回复从哪来

用上了哪一个就停在哪一个。失败之后不会再换一个模型。

1. 「自带 API」里保存过密钥：只走那个 OpenAI 兼容接口。地址只接受 https，或本机的 `http://127.0.0.1`。密钥进系统钥匙串。
2. 否则，本机 `http://127.0.0.1:5678/webhook/zhiji-speak` 有应答：走 n8n。
3. 否则，LM Studio 已在 `127.0.0.1:1234` 加载对话模型：走本机模型，并检查引用和编造。
4. 否则，这一问已经有盘：只把事实写进回复。
5. 否则：说明没有连上模型，请你接一个。

强制只走 n8n，断了就报错，不列出事实：

```bash
ZHIJI_SPEAK=n8n pnpm start
```

跳过 n8n，只用本地模型、自带 API，或盘面事实：

```bash
ZHIJI_SPEAK=local pnpm start
```

## 可选：本机 n8n

作者机器上的会诊网关是 Docker 里的 n8n，模型是你自己的智谱 GLM-4-Plus。步骤、凭证格式和许可证见 [n8n/README.md](n8n/README.md)。n8n 只监听本机。不要把 5678 暴露到公网。密钥留在 n8n 的凭证里。

`lab/` 仍使用另一条 webhook：`/webhook/zhiji-consult`。那是浏览器会诊页，不是这个桌面端。

## 打包

macOS：先退出已经打开的知几，再执行

```bash
scripts/build-macos-app.sh /path/to/Electron.app
```

默认装到 `/Applications/知几.app`。换位置：

```bash
INSTALL_DIR="$HOME/Applications" scripts/build-macos-app.sh /path/to/Electron.app
```

Windows：在 Windows 上执行

```bash
pnpm dist:win
```

安装包在 `release/`。系统通知和密钥存储在 Windows 与 macOS 上行为不同，改到这些功能时两边都要试。这两条打包命令的产物没有放进 v1.0.0 Release。

## 这一版桌面端

- 打开后是知几这一席。欢迎语是：「我是知几。观事之微，方可问吉凶。……」
- 可以新建项目，也可以建群，再请紫微、奇门加入。紫微和奇门不预先占着侧栏。
- 工作区绑定一个你选的本地文件夹。文件只在你引用之后才进入这一问。没有工作区时，发消息会在本机建一个默认工作区。
- 消息下可以开讨论串，点「让知几接这条」会带着这条讨论和当前工作区继续写。讨论串要接话，需要上面的模型之一；没有模型时会说明接不上，不编一段话。
- 提醒可以记生日、纪念日、考试和约定，支持每年、每 N 天，以及提前几天。到点在这台电脑上通知一次。
- 侧栏还有资料库和知识库，内容留在本机。

工作区与讨论串的范围见 [docs/design/P0-workspace-thread.md](docs/design/P0-workspace-thread.md)。

## 边界

- 会诊仍可能说错。依据面板用来核对盘面，不等于已经做过事实校验。
- 没有模型时的回复不是判断，只是事实列表。
- 时辰不详时，分辨率会下降，不能当成精确命盘。
- 不做医疗、法律、投资或生死断言。
