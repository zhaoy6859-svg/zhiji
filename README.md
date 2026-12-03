# 知几

本地优先的桌面会诊。把一件眼前的事，推到能核对的依据上。

紫微斗数看长期结构，奇门遁甲看发问这一刻。两套盘都在本机用 [iztro](https://github.com/SylarLong/iztro) 和 3meta 算完，出生信息不出这台电脑。模型只被允许在这些结构化事实里说话：判断要能点回 `[E编号]`，时辰不够就停在还能确定的那一层，两套盘对不上就把分歧留下，不收成一句「综合来看」。

领域是传统术数里能写成结构化事实的那一部分。它不生产更全的命书，也不承诺算得准。

by 天水一壤 · [MIT](LICENSE)

## 一次会诊长什么样

桌面端实机录制。没有接上模型时，回复第一句写明「没有连上模型」，后面只复述本机刚算出的事实；点 `[E编号]` 打开右侧依据。

![桌面端一次会诊：提问、填写命主、列出本机盘面事实、点开依据](docs/media/desktop-consult.gif)

![同一轮的静止画面：左侧会话，中间是带 E 编号的事实，右侧是盘面依据](docs/media/desktop-evidence.png)

打开后的会话本身是这样：

![知几桌面端：左侧消息与工作区，中间是欢迎语](docs/media/desktop-shell.png)

## 它处理什么问题

适合拿一件具体的事来问，例如下个月考试怎么排，或一段关系要不要先停。时辰可以是确切、模糊时段，或时辰不详。

- 时辰不详：不排紫微命宫、身宫、四化和大限。
- 模糊时段：候选时辰摊开。对得上的才写成共同点，对不上的标成「没有共同点」，不偷偷挑一个时辰。
- 紫微和奇门都在时，两层都留下。没有模型时，不把它们写成一段判断。

## 公开演示页能做什么

[知几演示页](https://zhaoy6859-svg.github.io/zhiji/) 是两个写好的案例：考试安排，和一段关系的边界。点「依据 E1」会在右侧对上那条事实。

这一页：

- 不运行模型
- 不接收、不上传出生信息或会话
- 案例是预置的，用来看交互，不是你的盘，数字也不等于桌面端当场算出的盘

## 在本机运行

需要 Node.js 22。不需要 Docker，也不需要 API 密钥就能打开，并看到本机起盘。

```bash
git clone https://github.com/zhaoy6859-svg/zhiji.git
cd zhiji
pnpm install
pnpm start
```

只用 npm 时：

```bash
npm install
npx electron .
```

`install` 会下载 Electron。下载慢时：

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ pnpm install
```

GitHub Release [v1.0.0](https://github.com/zhaoy6859-svg/zhiji/releases/tag/v1.0.0) 没有附安装包。上面这条是目前在一台新机器上打开桌面端的路径。更细的说明在 [README_APP.md](README_APP.md)。

打开后留下称呼。第一次问需要起盘的事，填写命主：公历日期、时辰、性别。盘在本机算完。

### 回复从哪来

用上了哪一个就停在哪一个。失败之后不会再换一个模型，也不会把没算过的盘说成已经看过。

1. 在输入框的模型菜单里保存过「自带 API」：只走那个 OpenAI 兼容接口。地址只接受 https，或本机的 `http://127.0.0.1`。密钥进系统钥匙串，不进仓库。
2. 否则，本机 `http://127.0.0.1:5678/webhook/zhiji-speak` 有应答：走 n8n 网关。作者机器上的会诊是这条，模型是你自己的智谱 GLM-4-Plus。步骤见 [n8n/README.md](n8n/README.md)。
3. 否则，LM Studio 已在 `127.0.0.1:1234` 加载对话模型：走本机模型，并检查引用和编造。
4. 否则，这一问已经有盘：只把事实写进回复，并写明没有调用模型。
5. 否则：说明没有连上模型。

只要网关、不要事实列表：

```bash
ZHIJI_SPEAK=n8n pnpm start
```

跳过 n8n：

```bash
ZHIJI_SPEAK=local pnpm start
```

### 打包

macOS：`scripts/build-macos-app.sh /path/to/Electron.app`，默认装到 `/Applications/知几.app`。

Windows：在 Windows 上执行 `pnpm dist:win`，安装包在 `release/`。这两份产物都没有放进 v1.0.0 Release。

## 边界

知几把术数里能结构化的部分做成可追溯的推演，不是经过验证的预测系统。不写通过率，不做医疗、法律、投资或生死断言。没有模型时的正文不是判断。最终仍由你来做。

## 仓库里有什么

- `app/`、`electron/`：1.0 桌面端。运行说明见 [README_APP.md](README_APP.md)。
- `n8n/`：可选的本机会诊网关，工作流是 `workflow-zhiji-speak.json`。
- `lab/`：浏览器会诊页，仍走它自己的 `/webhook/zhiji-consult`，不是桌面端的入口。
- `docs/index.html`：公开演示，GitHub Pages 用的就是它。
- 仓库根目录的 `index.html`：静态排盘页「星鉴」，说明见 [docs/xingjian.md](docs/xingjian.md)。

排盘库 iztro 为 MIT，版权归原作者。密钥、会话和出生信息不在仓库里。
