# 知几 · 浏览器会诊页

这是 1.0 里附带的浏览器页面，入口是 `lab/index.html`。桌面端见 [README_APP.md](../README_APP.md)。

这一页做紫微与奇门的会诊：填出生日期、时辰、性别和一件具体的事，本机排出两张盘，再由本机服务转述成会诊简报。简报先给结论，再写命盘、事盘、分歧和边界。展开结构化盘面可以核对事实。

## 本地运行

在仓库根目录：

```bash
# 方式一：环境变量
ZHIPU_API_KEY='你的 key' node server.mjs

# 方式二：本机临时文件，不要提交
printf '%s' '你的 key' > /tmp/zhiji_api_key && chmod 600 /tmp/zhiji_api_key
node server.mjs
```

打开 `http://127.0.0.1:8787/lab/`。

服务端只代理 `/api/chat`，密钥不进入浏览器。静态文件只开放 `/lab/`、`/fonts.css`、`/art/`、`/assets/`、`/index.html`。

## 这一版的范围

紫微与奇门。单轮会诊。领域由使用者选择。奇门按 3meta 的默认起局。不把密钥放进 GitHub Pages 或任何静态文件。

## 依赖

- [iztro](https://github.com/SylarLong/iztro)（MIT）：紫微排盘
- [3meta](https://github.com/3metaJun/3meta)（MIT）：奇门排盘
- 智谱 GLM：会诊语言层
