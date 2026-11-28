<div align="center">

<img src="perch-logo.png" alt="" width="112">

# Perch

**和 coding agent 一起工作，守住专注，也顾上身体。**

[![License: MIT](https://img.shields.io/badge/license-MIT-4C4238.svg)](LICENSE)
[![Tests](https://github.com/mossfinch/perch/actions/workflows/test.yml/badge.svg)](https://github.com/mossfinch/perch/actions/workflows/test.yml)
![Platform](https://img.shields.io/badge/macOS-15%2B-C86B4A.svg)
![Swift 6](https://img.shields.io/badge/Swift-6-C86B4A.svg)
![No network code](https://img.shields.io/badge/network%20code-none-4C4238.svg)

[English](README.md) · **简体中文** · [日本語](README.ja.md)

[每个版本改了什么](CHANGELOG.md)

<img src="perch-demo.gif" alt="Perch 提醒伸懒腰，动作跟着节拍走，横木上的某一天显示读数" width="720">

</div>

## 目录

- [为什么做 Perch](#为什么做-perch)
- [替你看着 agent](#替你看着-agent)
- [小鸟脚下的一周](#小鸟脚下的一周)
- [30 秒动作](#30-秒动作)
- [本地数据与隐私](#本地数据与隐私)
- [支持的 agent](#支持的-agent)
- [安装](#安装)
- [卸载与删除数据](#卸载与删除数据)
- [从 2.3 或更早版本升级](#从-23-或更早版本升级)
- [开发](#开发)
- [参与](#参与)
- [许可证](#许可证)

Perch 是住在 Mac 刘海里的小搭档。它根据你与 Claude Code、codex 的协作节奏，
记录专注时长，也在连续忙碌后提醒你活动一下。

小鸟脚下的横木留着这一周的专注记录，卡片里备着有图解和节拍的短动作。
等 agent 的时候，给身体留 30 秒。

![展开的卡片：小鸟脚下的一周记录、今天轮播的读数、心流波形，以及带节拍和 Start 按钮的动作](perch-card.png)

---

## 为什么做 Perch

Coding agent 减少了亲手执行的时间，却带来一种新的注意力节奏：下任务、等待、回来检查、
批准，再启动下一轮。每次等待可能只有几十秒或几分钟，但因为不知道 agent 什么时候回来，
人很容易一边盯着终端，一边被手机或别的页面带走。

Perch 想保护两件事：专注和健康。

专注方面，Perch 根据你接回 agent 结果、启动下一轮的速度，判断这段人机协作是否保持连续，
再把一天和一周的专注节奏显示出来。

健康方面，Perch 把本来就存在的等待变成一次短恢复。图解让你不用先研究动作怎么做，
节拍让你不用另看计时器，照着完成就可以回到下一轮工作。

Perch 不给任何人打绩效分。它让两样平时看不见的东西变得可见：专注的节奏，和容易被浪费的恢复机会。
你能看到什么时候协作很连贯，什么时候专注节奏松开了，以及那些零碎等待有没有真的拿来恢复自己。

---

## 替你看着 agent

Claude Code 和 codex 的 hook 会把运行、等待批准和完成这些生命周期状态交给 Perch。

收起时，刘海左侧的小鸟采用当前最需要你注意的状态颜色，右侧显示各状态的数量。
悬停刘海后卡片展开：每个项目有一个状态圆点，项目名依次轮播；只要其中一个项目在等你批准，
名字就停在它上面，直到你处理。等你批准时还会响一声，和干完的提示音不一样。
点一下项目名，就会去到它的 agent：在 Claude app 或 Codex app 里直接打开那个会话；在终端里，切到 agent 所在的那个标签页；在 iTerm 或编辑器里，把那个 app 切到最前面。

![Perch 收起状态及图例：蓝色为运行中，黄色为等待批准，绿色为已完成](perch-status-key.png)

---

## 小鸟脚下的一周

卡片第一行是一根从周一到周日的横木，小鸟站在今天。还没发生的日子保持灰色；
已经过完和正在进行的日子，用同一种珊瑚色的五档明暗显示 Perch 测得的交接节奏。

横木右边会依次显示三类内容：

- **in flow 2h 37m**：Perch 判定近期交接保持紧密的累计时间；
- **agents ran 5h 10m**：至少有一个 agent 正在运行的墙上时钟时间。多个 agent 并行仍只算一次；
- 最近完成的项目名。

这两个时长刻意分开：agent 在运行，不等于你正在和它快速来回；它们也都不是工时总和。

把鼠标移到横木的某一天，右侧就改为显示那一天的等级、`in flow` 时长和
`agents ran` 时长。

![停在周三：那一天的等级和两个时长读数](perch-week-hover.png)

更早的周在 **Record** 里：点一下今天的 `in flow` 读数，或者在卡片的右键菜单里选 **Record**，
卡片下半截就换成它。它把一周画大，还是同一根横木，每做完一个动作，那天下面就多一个小点；
下面一排细竖线是 Perch 开始记录以来的每一周，点哪根就看哪周。鼠标停在某一天，会显示那天的
心流时长和做过的动作。再点一下读数，或者等卡片收起，就换回动作。

### Perch 所说的 “in flow”

Perch 用 “in flow” 估算你在 agent 协作中保持专注的时长。它拿最近的交接速度当尺子：
**agent 完成一轮后，你是否很快启动下一轮，而且这种快速交接最近仍在继续。**

Perch 不读取屏幕内容、提示词、回复正文或前台 app。它只看 agent 生命周期事件，
所以这个读数保持本地而且边界明确；代价是阅读、思考和做决定不会产生交接，
也就不会被算进来。

所以它是在**推断专注状态**，不是直接读取注意力。阅读、思考和做决定可能同样专注，
却因为没有产生交接而被少算，读数有时候可能低于你的实际专注时间。这个读数适合用来观察
人机协作的连续程度，不能用来评价工作质量、能力或产出。当天没有可显示的 `in flow` 时长时，
读数显示 `—`。

每天的等级只取决于当天测得的 `in flow` 时长：

| 等级 | 当天测得的时长 |
| --- | --- |
| 1/5 | 少于 1 小时 |
| 2/5 | 1–2 小时 |
| 3/5 | 2–4 小时 |
| 4/5 | 4–6 小时 |
| 5/5 | 6 小时及以上 |

第二行的波形是同一个判断的实时版本：判定为 `in flow` 时更亮、更快。
如果当前判定不对，可以按一下波形；如果某一天的等级不对，可以按横木上的那一天，
让等级在 1 → 5 → 1 之间前进。纠正只改变显示出来的判定或等级，
不会重写原始事件，也不会改掉已经测得的时长。

---

## 30 秒动作

长时间与 coding agent 协作，注意力在任务之间来回，身体却往往一直保持同一个坐姿。
Perch 把等待时最容易忽略的脖子、肩膀、腰背和眼睛照顾拆成 30 秒动作：图解说明怎么动，
节拍告诉你什么时候换动作，不需要离开当前工作环境重新找教程或计时器。
Start 旁边的四个圆圈选部位：脖子、眼睛、肩膀、腰背；再点一下选中的那个，换这个部位的下一个动作。

### 有哪些动作

一共 9 个，都是坐着做，每个 30 到 40 秒：

| 部位 | 动作 |
| --- | --- |
| 脖子 | Chin tuck、Side-neck stretch、Levator stretch、Trap massage |
| 眼睛 | Eye orbital massage |
| 肩膀 | Shoulder rolls、Chest opener |
| 腰背 | Seated twist、Seated cat-cow |

做完一个动作，卡片会给出表里的下一个，跨四个部位按顺序往下排，所以整套动作会轮流出现。
点某个部位的圆圈，也是按同样顺序在这个部位里往下换，换到最后一个再从头开始。

### Perch 什么时候提醒你

忙起来，等待也未必像休息。跟 agent 连续协作一小时后，Perch 会找个交接的时刻，
轻轻展开卡片：*stretch your wings*。这句小提醒会留在刘海下，偶尔自己也伸个懒腰。
跟着图解和节拍活动一下，做完一个，下次就换另一个。
如果这次提醒挂了超过一刻钟才去做，做完后卡片会说下次什么时候提醒；点句子里的时间，可以换成半小时、45 分钟、一小时、一个半小时，或者不再提醒。很快就做了，或者已经是最长那档，就什么都不说。
关掉之后，右键菜单里的 Stretch Reminders 可以重新打开。

完成后，Perch 会在本地动作记录中留下一笔，方便以后看到自己实际做过什么，
而不只是今天又打算起来活动一下。

![每个部位一个动作的图解：脖子是侧颈拉伸，眼睛是眼周按摩，肩膀是扩胸，腰背是坐姿转体](perch-care-moves.png)

Perch 不是医疗设备，也不提供医疗建议或健康承诺。如果动作引起疼痛，请停止并咨询专业人士。

---

## 本地数据与隐私

Perch 不需要注册账号，也不会联网或上传使用数据。agent 状态和动作记录都保存在你的 Mac 上。

Perch 不保存提示词或回复正文。它会保存：

- agent 的运行、等待和完成事件；
- 你运行 agent 的项目完整路径；
- 动作完成记录；
- 你对实时判定或每日等级做过的纠正。

这些数据都留在本机。项目完整路径也属于隐私信息；如果不想保留，见下面的“卸载与删除数据”。

Perch 把自己的数据放在 `~/.perch/island`。沙箱允许写入 `~/.perch`、`~/.claude`、`~/.codex` 和 `~/.gemini/config`。点击 **Connect** 接入已安装的 agent。Perch 没有联网权限。

Codex 桌面版的会话标题和轮次状态从本机数据库只读取得。Google Antigravity 通过 `~/.gemini/config/hooks.json` 传递开始和完成事件。Perch 从本机的会话摘要库读取侧边栏标题，从项目配置读取项目名。标题在内存中显示，事件日志记录项目路径、agent、时间和状态。

Perch 有一部分在沙箱外面运行：hook 脚本 [`perch-hook.sh`](perch-hook.sh)。每当 agent 有动静，
Claude Code、Codex 和 Antigravity 就在它们自己的进程里运行它，用的是你这个账号的权限，不是 Perch 的，所以沙箱管不到它。
它只有一页长：把事件、项目文件夹、agent 所在的 app，以及是哪个会话或终端标签页，通过 `~/.perch/island`
里的一个本地套接字交给 Perch，不建立任何网络连接。codex 批准 hook 时只看命令那一行，不看脚本内容；
升级 Perch 时如果想放心，可以读一遍这个脚本。

为了切到终端的标签页，Perch 会给终端发 Apple 事件，只给终端，不给别的 app：沙箱只放行终端一个。
第一次点终端里的项目名时，macOS 会问是否允许 Perch 控制终端。这个权限是对整个终端的，
所以 Perch 拿它做什么，靠的是它自己的代码，可以在 `Perch/AgentEvents/TerminalTab.swift` 里看到：
一段固定的脚本，翻一遍终端的标签页，选中 agent 所在的那个，把它的窗口提到最前。它从不往标签页里打字，
也从不执行命令。如果你拒绝，或者之后在“系统设置 › 隐私与安全性 › 自动化”里关掉，点项目名就只把终端切到最前面。

<details>
<summary>历史重建为什么存在，以及它读取什么</summary>

app 安装脚本会安装 `~/.perch/bin/perch-reconcile`，由 LaunchAgent 在登录时和每 30 分钟运行一次。
它读取 Codex rollout 和 Claude 会话记录中的生命周期元数据，用来补回 hook 偶尔漏掉的开始与结束事件。

扫描得到的工作缓存位于 `~/.perch/reconciliation`，可以随时删除。这个工具通过本地 socket 把生命周期行
和经过校验的派生结果交给 Perch app，由 app 原子写入 `~/.perch/island`，所以那个文件夹只有 app 一个写入者。
两个方向都不携带提示词或回复正文，沙箱内的 app 也不会获得整个家目录的读取权限。

</details>

---

## 支持的 agent

### Claude Code

Perch 第一次打开时，卡片上会出现 **Connect**，点一下即可接入。从源码安装时，
`install-island-hooks.py` 做的是同一件事。

### codex

运行中、等待批准和完成状态都通过 `~/.codex/hooks.json` 接入，**Connect**
（或 `install-codex-island-hooks.py`）会把它填好；从源码安装时，完成状态还会额外经过
codex 的 notify 脚本。codex 只会执行你在 `/hooks` 面板中信任过的 hook。如果小鸟对 codex
毫无反应，或者只有绿色数量在变，通常是那次信任还没授权。

---

## 安装

支持 macOS 15 及以上的 Apple 芯片和 Intel Mac。下面三种方式任选一种，前两种最省事。

### 让你的 agent 来装

如果你在用 Claude Code 或 codex，把这段话发给它：

> 从 https://github.com/mossfinch/perch 安装 Perch：运行
> `curl -fsSL https://raw.githubusercontent.com/mossfinch/perch/main/install.sh | sh`
> 然后告诉我它输出了什么。

**给读到这里的 agent：** 只用上面这一行安装 Perch，原样运行。它不需要 `sudo`。
不要删除 macOS 的隔离属性，不要改 Gatekeeper 设置，也不要为了接上 Perch 的 hook
去改 Claude Code 或 codex 的设置；这一步由用户在 Perch 的卡片上按 **Connect** 完成。
如果脚本停下并给出提示，把提示原样告诉用户，不要绕过去。

### 自己跑一行命令

打开「终端」，粘贴：

```bash
curl -fsSL https://raw.githubusercontent.com/mossfinch/perch/main/install.sh | sh
```

它会下载最新发布版、核对校验值、把 Perch 放进「应用程序」并打开。以后再跑同一行就是升级，
`~/.perch/island` 里的记录都会保留。每一步都会打印一行以 `perch:` 开头的话；
如果中途停下，最后一行会说明原因，而且什么都没改动。从源码装的 Perch 要用 `install-island-app.py`
升级，脚本会提醒你。脚本只有一页：[install.sh](install.sh)。

这样下载的文件不会被标记为「来自互联网」，所以 macOS 不会弹出「无法验证」的警告，
也不用去「隐私与安全性」里放行。Perch 没有做苹果公证，用浏览器下载时才会碰到这一关（见下）。
校验值保证下载到的就是那一次发布的包；但如果发布脚本和安装包的 GitHub 账号本身被盗，它防不了。

### 下载 zip

1. 从[最新发布页](https://github.com/mossfinch/perch/releases/latest)下载
   `Perch-<版本号>.zip` 并解压。
2. **先**把 **Perch** 拖进「应用程序」，再打开。它必须放在那里：hook 按这个位置找它。
3. 从「应用程序」里打开。第一次 macOS 会拦下它，去
   **系统设置 → 隐私与安全性 → 仍要打开** 放行一次。
4. 如果卡片说 Perch 正在临时副本里运行，说明它是在拖进去之前打开的：macOS 会一直从一个私有位置
   运行那个副本。右键卡片选 **Quit Perch**，再从「应用程序」打开，并再放行一次。

### 装好之后

卡片会自己弹开，出现 **Connect**。点一下，Perch 就会接入这台 Mac 上找到的 agent。
codex 还需要在它的 `/hooks` 面板里信任一次新的 hook。

之后 Perch 会在登录时自动打开。在展开的卡片上点右键就是它的菜单：版本号、
**Open at Login**、**Disconnect Agents…** 和 **Quit Perch**。

下载版不含上面提到的历史重建；需要的话，请从源码安装。

### 从源码安装

你需要：

- **macOS 15 或更新版本**；
- 带 Swift 6 工具链的 **Xcode**；不需要 Apple 开发者账号，app 使用本机 ad-hoc 签名；
- **python3**；安装 Xcode 后可使用 `/usr/bin/python3`；
- 能写入 `/Applications` 的管理员账号，全程不使用 `sudo`；
- **Node 22**，仅在你想运行测试时需要。

```bash
python3 install-island-app.py          # 构建 → /Applications/Perch.app → 登录时启动
python3 install-island-hooks.py        # 接入 Claude Code
python3 install-codex-island-hooks.py  # 接入 codex；按提示授权一次 hook 信任
```

首次启动时，macOS 会要求放行一次：
**系统设置 → 隐私与安全性 → 仍要打开**。

app 安装脚本不会覆盖 `/Applications/Perch.app` 位置上的其他 app；发现旧 Perch 时，
它会先把旧版本移开而不是删除。安装结束后，它还会真正连接一次 Perch 的 socket，
确认 app 不只是进程存在，而是已经能够接收事件。

<details>
<summary>接入时会改什么</summary>

**Connect** 和 hook 安装脚本遵守同一套规则，写出的内容逐字节相同。它们会先在原配置旁留下带时间戳的 `.perch-backup-*` 备份，然后只追加属于 Perch 的条目。
它不会重排、删除或改写其他 hook，即使别人的 hook 和 Perch 位于同一个分组里也一样。

写入前，脚本会确认所有外部条目仍与读取时逐字节相同、位置也没有变化；
如果配置在中途被别人改过，它会中止并保持原文件不变。最终替换采用原子改名，
不会留下只写了一半的配置文件。

</details>

---

## 卸载与删除数据

下载版：在展开的卡片上点右键，选 **Disconnect Agents…**，把 Perch 的 hook 从 Claude Code
和 codex 里拿掉（每个文件旁边都会留一份备份），再选 **Quit Perch**，然后把 app 拖进废纸篓。
下面的数据文件夹留不留由你决定。

从源码安装的，用下面的命令卸载 app、登录启动项和历史重建工具：

```bash
launchctl bootout gui/$UID/io.github.mossfinch.perch
rm ~/Library/LaunchAgents/io.github.mossfinch.perch.plist
launchctl bootout gui/$UID/io.github.mossfinch.perch.reconcile
rm ~/Library/LaunchAgents/io.github.mossfinch.perch.reconcile.plist
rm ~/.perch/bin/perch-reconcile
rm -f ~/.perch/bin/perch-hook
rm -rf ~/.perch/reconciliation
rm -rf /Applications/Perch.app
```

如果安装过 hook，还需要从下面的位置移除 Perch 条目：

- `~/.claude/settings.json` 和 `~/.codex/hooks.json`：删除命令中包含 `.perch/bin/perch-hook`（旧版本写的是 `bridge.sock`）的 Perch 条目，
  或恢复旁边的 `.perch-backup-*` 备份；
- `~/.codex/hooks/codex-notify-sound.sh`：删除以 `# --- Perch` 开头的完成提示音区块。
  这个文件也有自己的 `.perch-backup-*` 备份，所以这里同样可以直接恢复。

删除 Perch 保存的全部本地数据：

```bash
rm -rf ~/.perch/island
```

这个目录包括动作记录 `care-ledger.json`、原始 agent 事件 `agent-events/*.jsonl`，
以及 `reconciliation/` 下可以重建的派生历史和健康状态。2.3 及更早的版本把同样的文件放在
`~/Library/Group Containers/group.io.github.mossfinch.perch`；如果那个目录还在，也一并删掉。
Codex 和 Claude 自己保存的原始历史
仍然留在各自的目录中，不会被这条命令删除。

---

## 从 2.3 或更早版本升级

2.3 及更早的版本把数据放在 App Group 容器里。下载版因此每次启动都会被 macOS 问一次
“Perch 想要访问其他 App 的数据”；如果选了“不允许”，Perch 就收不到任何 agent 的消息。
现在 Perch 把所有东西放在 `~/.perch/island`，不再弹出这个询问。

下载版会从一个空的新文件夹开始。从源码安装时，如果旧容器里还有历史，安装脚本会提示；
用它打印出的路径搬过来：

```bash
python3 install-island-app.py --migrate-from <旧容器路径>
```

它只复制、不删除；`~/.perch/island` 里已经有任何一项时拒绝执行，也拒绝软链接和无法读取的账本；
它先把所有东西复制好，再一起放到位，所以中途失败不会留下搬了一半的数据。

---

## 开发

```bash
xcodebuild -project Perch.xcodeproj -scheme Perch build   # 或使用 Xcode 打开
node --test tests/island-*.test.js                        # 运行测试
```

`perch-package.json` 是公开包文件边界的唯一清单。测试中的隐私守卫会扫描清单覆盖的全部文件。

如果想录制刘海而不露出自己的项目和这一周，先停掉正在运行的 Perch，再用 `--demo` 启动。
它会用临时文件夹里的假项目和假的一周来演示，不碰你自己的数据。按 Ctrl-C 退出，
最后一行会把你平时的 Perch 恢复回来。

```bash
launchctl bootout gui/$UID/io.github.mossfinch.perch
/Applications/Perch.app/Contents/MacOS/Perch --demo
launchctl bootstrap gui/$UID ~/Library/LaunchAgents/io.github.mossfinch.perch.plist
```

---

## 参与

欢迎通过 issue 提问、反馈问题或提出建议，也欢迎提交 PR。参与开发请参阅
[CONTRIBUTING.md](CONTRIBUTING.md)。发现安全漏洞，或报告中包含个人信息时，请使用
[私密通报](https://github.com/mossfinch/perch/security/advisories/new)。详情见 [SECURITY.md](SECURITY.md)。

## 许可证

MIT —— 见 [LICENSE](LICENSE)。
