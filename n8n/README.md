# 知几 1.0 · 会诊网关

排盘在 Electron 本机完成，用的是 iztro 和 3meta。n8n 只负责把已经算好的依据写成回复。模型密钥放在 n8n 的凭证里，不进仓库，也不进桌面端。

这是可选网关，不是打开桌面端的前提。桌面端在 `http://127.0.0.1:5678/webhook/zhiji-speak` 有应答时使用 `workflow-zhiji-speak.json`。端口没有服务时，不会假装已经会诊：有盘面就只列出本机事实，没有盘面就说明没有连上模型。要强制只走这条网关、断了就报错，启动时加上 `ZHIJI_SPEAK=n8n`。

`lab/` 使用 `workflow-zhiji.json`，地址是 `http://127.0.0.1:5678/webhook/zhiji-consult`。

## 启动

需要 Docker。在本目录执行：

```bash
docker compose up -d
```

打开 http://127.0.0.1:5678 ，第一次创建 owner 账号。n8n 只监听本机，不要把 5678 暴露到公网。

## 导入桌面端工作流

1. 右上角 **Import from file**，选择 `workflow-zhiji-speak.json`。
2. 打开智谱节点，新建 **Header Auth** 凭证。Name 填 `Authorization`，Value 填 `Bearer <你的智谱 API key>`。
3. 选中该凭证，激活工作流。

`credential-template.json` 只说明凭证的格式。不要把真实密钥写进仓库。

## 桌面端收到什么

输入包括问题、事项、时辰、历史、依据、工作区和讨论串。输出是 `{ content, model, evidence }`。

## 许可

n8n 使用 Sustainable Use License。本地运行自己的会诊网关可以。若要把它打进对外发行的应用，先看 n8n 的许可证。
