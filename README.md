# Ruflo Console 中文版

![插件版本](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FAlanChuaDev%2Fruflo-console-zh%2Fmain%2Fplugins%2Fruflo-console%2F.claude-plugin%2Fplugin.json&query=%24.version&label=%E6%8F%92%E4%BB%B6%E7%89%88%E6%9C%AC&color=blue)
![许可证](https://img.shields.io/badge/license-MIT-green)
![语言](https://img.shields.io/badge/%E8%AF%AD%E8%A8%80-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-red)
![Claude Code](https://img.shields.io/badge/Claude%20Code-plugin-orange)

**[中文](#中文) · [English](#english)**

让 Claude Code 里的 ruflo 控制台说中文：近 7000 条界面翻译，装上即用。

Simplified Chinese edition of `ruflo-console`, the Ruflo cockpit for Claude Code.

> 非官方版本。原作：[ruvnet/ruflo](https://github.com/ruvnet/ruflo)（MIT）。
>
> Unofficial. Original work: [ruvnet/ruflo](https://github.com/ruvnet/ruflo) (MIT).

## 快速安装 · Quick start

```
claude plugin marketplace add AlanChuaDev/ruflo-console-zh
claude plugin install ruflo-console@ruflo-zh
```

完全退出 Claude 再打开，新开会话输入 `/ruflo`。装过英文原版的，请[先卸载](#安装步骤)。

Quit Claude, reopen it and type `/ruflo` in a new session. [Remove the original first](#install) if you have it.

<p align="center"><img src="docs/images/panel.png" width="820" alt="中文版概览页 / Chinese overview page"></p>

| 汉化前 Before | 汉化后 After |
|---|---|
| <img src="docs/images/before.png" width="360" alt="英文原版面板 / original English panel"> | <img src="docs/images/after.png" width="360" alt="中文面板 / Chinese panel"> |

---

## 中文

### 这是什么

`ruflo-console` 是 Claude Code 里的一个插件面板：在对话旁边查看蜂群、智能体、任务认领、记忆、费用、安全扫描等。本仓库把面板界面翻成了简体中文。

- 基于上游 `ruflo-console` **v0.52.1**（ruflo 3.88.0，提交 `9c032d2`）
- 已在 Windows 版 Claude 桌面应用（Claude Code 2.1.346）上实测：安装、打开面板、修改设置
- macOS、Linux、终端版和云端会话**还没有实测**

### 常用命令

| 命令 | 打开什么 |
|---|---|
| `/ruflo` | 控制台 |
| `/ruflo swarm` | 蜂群：启动蜂群、生成智能体 |
| `/ruflo memory` | 记忆 |
| `/ruflo cost` | 费用 |
| `/ruflo settings` | 设置 |
| `/ruflo help` | 全部命令说明 |
| `/ruflo close` | 关闭面板 |

### 安装步骤

需要先装好 Claude Code（桌面应用或终端版），下面的命令在终端（Windows 用 PowerShell）里运行。

**第 1 步：卸载英文原版（没装过就跳过）**

两个版本的插件同名，不能一起用。

```
claude plugin uninstall ruflo-console@ruflo
```

如果当初是装在某个项目里的，先 `cd` 到那个项目文件夹，再在命令后面加 `--scope project`。

**第 2 步：添加本插件市场**

```
claude plugin marketplace add AlanChuaDev/ruflo-console-zh
```

**第 3 步：安装中文版**

```
claude plugin install ruflo-console@ruflo-zh
```

Claude Code 2.1.275 及以上也可以在聊天框里一步完成第 2、3 步：

```
/plugin install ruflo-console --marketplace AlanChuaDev/ruflo-console-zh
```

**第 4 步：完全退出 Claude，再重新打开**

只关窗口可能不够，要从系统托盘里退出。

**第 5 步：打开面板**

新开一个**本地**会话，在聊天框输入下面的命令并回车，面板会出现在右侧：

```
/ruflo
```

如果没有打开，可以直接对 Claude 说“打开 ruflo 控制台”。初始化过 ruflo 的文件夹里，面板可能会自动打开。

装一次即可，**所有文件夹都能用**；面板显示的是当前文件夹的数据。

也可以直接打开某一页，例如 `/ruflo swarm`、`/ruflo memory`、`/ruflo settings`。

**第 6 步：让面板有数据**

新项目里很多格子显示 `n/a`，这是正常的。打开蜂群页（`/ruflo swarm`），按“从这里开始”里的步骤点 **执行这步**。每个会改动东西的操作都会先问你。

### 云端会话（尚未实测）

云端会话读不到你电脑上的插件。打开 <https://claude.ai/customize/plugins>，选 **Add → Add marketplace**，填 `AlanChuaDev/ruflo-console-zh`，安装 `ruflo-console`，然后**新开**一个云端会话。

### 常见问题

| 现象 | 处理 |
|---|---|
| `Unknown command: /ruflo` | 确认第 3 步成功，然后完全退出再打开 |
| `/ruflo` 只打印文字、不开面板 | 按下面“更新”升到最新版 |
| 面板还是英文 | 英文原版还装着，回到第 1 步卸载 |
| 部分文字仍是英文 | 见下面“翻译范围” |

### 更新和卸载

**更新**：依次运行两条命令，然后完全退出 Claude 再打开。

```
claude plugin marketplace update ruflo-zh
```

```
claude plugin update ruflo-console@ruflo-zh
```

**卸载**：

```
claude plugin uninstall ruflo-console@ruflo-zh
```

### 翻译范围

翻译由 AI（Claude）完成，**没有逐条人工校对**。下面这些保留英文或可能是英文：

- 产品名和术语：Claude、Codex、MCP、AgentDB 等
- 命令、文件路径、ID
- 你项目里的数据：智能体名、任务标题等
- 画成图片的文字和动画
- 少数零散短语和被截断的行

### 和原版有什么不同

插件会在你的电脑上运行代码，所以改动列清楚：

1. 增加 `hooks/zh/`：词典和翻译层，只在**显示时**把英文换成中文
2. `hooks/register.ts`、`hooks/views/pane.ts`：接入翻译层
3. 插件市场名改为 `ruflo-zh`，设置页和插件目录里针对本插件的命令跟着改
4. 更新检查指向本仓库，不再指向原仓库
5. 在桌面应用里，`/ruflo` 打开面板，而不是把页面打印成文字
6. 不包含上游的测试文件

### 改进翻译

在 `translation/extra.tsv` 里加一行“英文 <Tab> 中文”，然后运行：

```
node translation/apply.cjs plugins/ruflo-console
```

欢迎提 Pull Request。

### 需要其他语言？发现翻得不对？

请 **[提一个 issue](https://github.com/AlanChuaDev/ruflo-console-zh/issues/new/choose)** 联系我：写明你想要的语言，或者贴上出问题的截图。（需要登录 GitHub。）

---

## English

### What this is

`ruflo-console` is a plugin pane for Claude Code that shows swarms, agents, task claims, memory, cost, security scans and more beside your chat. This repository is its Simplified Chinese edition.

- Based on upstream `ruflo-console` **v0.52.1** (ruflo 3.88.0, commit `9c032d2`)
- Tested on the Claude desktop app for Windows (Claude Code 2.1.346): install, opening the pane, changing a setting
- macOS, Linux, the terminal CLI and cloud sessions are **not tested yet**

### Common commands

| Command | Opens |
|---|---|
| `/ruflo` | The console |
| `/ruflo swarm` | Swarm: start one and spawn agents |
| `/ruflo memory` | Memory |
| `/ruflo cost` | Cost |
| `/ruflo settings` | Settings |
| `/ruflo help` | All commands |
| `/ruflo close` | Closes the pane |

### Install

You need Claude Code (desktop app or CLI). Run these in a terminal.

1. If you have the original installed, remove it first (the two share a name). Add `--scope project` if you installed it for one project.
   ```
   claude plugin uninstall ruflo-console@ruflo
   ```
2. Add this marketplace.
   ```
   claude plugin marketplace add AlanChuaDev/ruflo-console-zh
   ```
3. Install.
   ```
   claude plugin install ruflo-console@ruflo-zh
   ```
   On Claude Code 2.1.275 or later, steps 2 and 3 are one command in the chat box:
   ```
   /plugin install ruflo-console --marketplace AlanChuaDev/ruflo-console-zh
   ```
4. Quit Claude completely and open it again.
5. In a new **local** session, type `/ruflo`. If no pane opens, ask Claude to “open the ruflo console”.
6. A fresh project shows `n/a` in many places. Open `/ruflo swarm` and follow the “start here” steps. Anything that changes something asks you first.

Installed once, it works in **every folder**; the pane shows the data of the folder you are in.

**Cloud sessions (untested):** at <https://claude.ai/customize/plugins> choose **Add → Add marketplace**, enter `AlanChuaDev/ruflo-console-zh`, install `ruflo-console`, then start a new cloud session.

### Update and uninstall

Update (run both, then quit Claude completely and reopen):

```
claude plugin marketplace update ruflo-zh
```

```
claude plugin update ruflo-console@ruflo-zh
```

Uninstall:

```
claude plugin uninstall ruflo-console@ruflo-zh
```

### Troubleshooting

| Symptom | Fix |
|---|---|
| `Unknown command: /ruflo` | Check that the install succeeded, then quit and reopen |
| `/ruflo` prints text but opens no pane | Update to the latest version |
| The pane is still in English | The original is still installed; remove it (step 1) |

### What is translated

The translation was made by AI (Claude) and has **not been proofread line by line**. Product names, commands, paths, IDs, your own project data, text drawn inside pictures and a few truncated lines stay in English.

### Differences from the original

1. Adds `hooks/zh/`: a dictionary and a layer that swaps English for Chinese **at draw time**
2. Connects that layer in `hooks/register.ts` and `hooks/views/pane.ts`
3. Uses the marketplace name `ruflo-zh`, including in the commands the console runs for itself
4. Checks this repository for updates instead of the original
5. In the desktop app, `/ruflo` opens the pane instead of printing the page as text
6. Leaves out the upstream tests

### Other languages and corrections

Please **[open an issue](https://github.com/AlanChuaDev/ruflo-console-zh/issues/new/choose)** to reach me: name the language you want, or attach a screenshot of the wrong text.

---

## License and credits

[MIT](LICENSE). Copyright (c) 2024-2026 ruvnet. All credit for the console goes to [ruvnet/ruflo](https://github.com/ruvnet/ruflo). This project is not affiliated with or endorsed by the original author or Anthropic.

---

如果这个项目帮到了你，欢迎点右上角的 ⭐ Star。If this helps you, please ⭐ star the repository.
