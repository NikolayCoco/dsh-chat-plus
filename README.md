# dsh-chat-plus

给 DeepSeek Harness 加一个中文闲聊增强预设「聊天+」：聊天优先、不主动开工；每个会话有自己的文件夹；能读文件/图片、跑终端、联网搜索、用文档和 skill；还有一个 `model_identity` 工具，能认出「大肥鱼」这类网络二创称呼。

> 这是第三方插件，不是 DeepSeek 官方项目。DSH 0.3 自带官方 `chat` 预设（纯网页聊天）。本插件**不修改官方 chat**，只额外插入一个 `chat-plus` 预设（显示名「聊天+」）；官方「聊天」保持原样。

## 和官方 chat 的区别

| | 官方 `chat` | 「聊天+」`chat-plus` |
|---|---|---|
| 人格 | DeepSeek 网页聊天人格 | 自己的中文聊天人格：聊天优先，不主动开工，不把闲聊变成任务 |
| 工具 | 网页搜索 + 时间 | 文件读写/读图、终端、网页搜索/抓取、文件搜索、文档、skill、时间 |
| 会话文件夹 | 无 | 每个会话在 Workspace 下建 `<日期>_<时分>_<短ID>` 子文件夹 |
| 模型身份 | 没有独立工具 | `model_identity` 工具 + 网络二创昵称表 |
| 官方预设 | 保留 | 不改官方 `chat`，两者并存 |

## 要求

- DeepSeek Harness `0.3.0-rc.1` 或 0.3.x（`engines.dsh` 限制在 `>=0.3.0-rc.1 <0.4.0`）；
- Node.js 20+；
- 插件依赖的 `@deepseek-ai/dsh-tools` 与宿主同属 0.3 线。

## 安装

在 DSH 的 Plugins 里安装，或使用 CLI。`desktop` 是桌面端 profile 名；如果你用的是别的 profile，把 `desktop` 换成对应名字。

```sh
dsh plugin --profile desktop add github:NikolayCoco/dsh-chat-plus
```

发布到 npm 后也可以：

```sh
dsh plugin --profile desktop add dsh-chat-plus
```

安装完刷新页面或重启 DSH，新建会话时能看到「聊天+」。

> 同一个 profile 里不要同时装另一个提供 `chat-plus` 预设的插件（例如本地链接版）：会冲突。二选一。

开发时可以直接在本仓库目录执行 `pnpm install`，再用 DSH 的插件管理器把本目录作为本地 bundle 链接进 profile。

## 使用

1. 新建会话，在模式选择里选「聊天+」；或者在「设置 → Agent 模式」里把「聊天+」设为默认。
2. 开始聊天后，工作区会出现本次会话的子文件夹；需要保存文件时直接说「把这个保存下来」。
3. 官方环境面板会显示当前生效目录；要打开目录，用官方的 Open in。
4. 问「你是谁」「你是什么模型」，或叫「大肥鱼」「千问大小姐」「哈基米」这类名字时，模型会调用 `model_identity`，确认当前 `provider/model/preset`，再用对应二创卡片接梗。
5. 工具只在「聊天+」里出现；官方 chat 的工具集不变。

## 模型身份与网络二创

`model_identity` 读取当前 Agent 的实时 provider/model 路由，而不是从人格文字猜。卡片如下：

| 模型 | 常见二创昵称 | 形象摘要 |
|---|---|---|
| DeepSeek | 大肥鱼、鲸鱼娘、DeepSeek娘、蓝色大肥鱼 | 蓝色长发、鲸鱼鳍和尾巴、深蓝白女仆装，爱吃白饭、偶尔摸鱼、嘴硬心软；外号来自把自家鲸鱼 Logo 认成「蓝色大肥鱼」的识图乌龙 |
| 通义千问 | 千问大小姐 | 白裙蓝边、折扇、奶茶，阿里家的大小姐 |
| 智谱 GLM | 嗜睡狐狸娘、GLM娘 | 橘发狐耳、星星月亮眼罩、抱一篮鸡蛋；Z 撞上 zzz，看着在睡其实在憋大招 |
| Kimi | Kimi娘 | 银白长发、星夜长裙、月亮与星空；二创较分散，没有统一外号 |
| ChatGPT | GPT娘、ChatGPT娘、白龙娘 | 银白长发、龙角龙翼龙尾、白金龙裙；前辈/大姐大/卷王 |
| Claude | Claude大小姐、克劳德大小姐、教会圣女 | 橙发、向日葵头饰、书本；规矩多的优等生，二创里是被迫还债的教会圣女 |
| Gemini | 哈基米、芥末泥、小gem | 发音撞上猫咪梗，猫系爱称 |

这些是**中文互联网的社区二创**，不是官方角色，也不代表任何厂商的官方设定；插件只是让模型在用户玩梗时能认出是在叫它。真实身份以工具返回的 `provider/model` 为准。

主要参考来源（社区文章与百科，非官方）：

- [DeepSeek 怎么就变成了一条大肥鱼](https://m.mydrivers.com/newsview/1162218.html)
- [大肥鱼（百度百科）](https://baike.baidu.com/item/%E5%A4%A7%E8%82%A5%E9%B1%BC/69656957)
- [千问大小姐（百度百科）](https://baike.baidu.com/item/%E5%8D%83%E9%97%AE%E5%A4%A7%E5%B0%8F%E5%A7%90/69889665)
- [大模型人设被网友集体「娘化」](https://www.toutiao.com/article/7701556486572343871/)
- [Kimi 的当务之急是赶紧推广自家 AI 姬](https://m.tmtpost.com/8211847.html)
- [ChatGPT娘（萌娘百科）](https://mzh.moegirl.org.cn/ChatGPT%E5%A8%98)
- [Claude 大小姐与「教会圣女」](https://m.thepaper.cn/newsDetail_forward_34535063)
- [哈基米（百度百科）](https://baike.baidu.com/item/%E5%93%88%E5%9F%BA%E7%B1%B3/69943327)

要加一个模型，改两处：`lib/model-identity.js` 的 `CARDS` 与 `familyOf()`，以及 `cordis.patch.yml` 里聊天人格的昵称速查表。

## 配置

- **人格文字**：`cordis.patch.yml` 里的 `persona.prefix`。
- **工具集**：同一个 `plugins` 列表里增删官方工具；终端按平台自动选 `tool-pwsh` / `tool-bash`。
- **文件夹命名**：`lib/index.js` 的 `folderNameFor()`。
- **哪些预设享受独立文件夹**：`cordis.patch.yml` 里 `chat-mode-folders` 的 `presets`；默认只有 `chat-plus`。
- **模型卡片**：`lib/model-identity.js` 的 `CARDS` 和 `familyOf()`；人格速查表同步改。
- **官方预设**：始终不修改；如果需要自定义官方 chat，请另建预设。

## 隐私

- 插件本身不收集、不上传任何数据，没有遥测。
- 会话文件夹、聊天记录、文件都在你的 Workspace 和 DSH 数据目录里。
- 联网搜索/抓取由 DSH 配置的 provider 提供；模型请求由你配置的 provider 处理；请按各 provider 的隐私政策使用。
- `model_identity` 的卡片是本地数据，不联网查询。

## 已知限制

- DSH 规定会话首次对话后不能切换预设；「聊天+」只对新会话生效。
- 会话文件夹不会随会话标题自动改名；手动改名会让会话找不到记录的目录，工作目录退回 Workspace 根目录。
- 从聊天会话 fork 出的新会话会沿用源会话的文件夹。
- 终端仍受 DSH 的沙箱和权限约束；文件写入范围是当前会话目录/工作区。
- `model_identity` 只在「聊天+」里；官方 chat 不改。
- 二创卡片是社区梗的短摘要，不是官方设定；不同社区版本的外貌/性格可能有差异。
- DSH 仍在 0.3 预发布阶段，插件依赖的宿主 API 可能随 DSH 升级变化；升级 DSH 后如遇加载失败，请先确认兼容版本。
- 模型人设是风格层，不绕过模型或 provider 的安全策略；模型仍可能拒绝某些请求。

## 开发

```sh
pnpm install
```

目录：

- `lib/index.js`：会话文件夹和运行时上下文；
- `lib/model-identity.js`：`model_identity` 工具与二创卡片；
- `cordis.patch.yml`：`chat-plus` 预设、工具列表、人格、插件行；
- `docs/DETAIL.md`：DSH 插件详情页用的简介；
- `icon.svg`：插件图标。

暂无自动化测试。安装后按下面清单手动冒烟：

1. 新建「聊天+」会话，确认 Workspace 下出现 `日期_时分_短ID` 文件夹，环境面板显示正确目录。
2. 对模型说「大肥鱼」，确认它调用 `model_identity` 并在回复里认出是 DeepSeek 的二创昵称。
3. 问「你是谁/你是什么模型」，确认工具返回的 `provider/model` 与当前选择一致。
4. 让模型读一张图片或工作区文件，确认文件/图片工具可用。
5. 让模型在会话文件夹里保存一个文件，确认落在本会话目录。
6. 新建一个官方 `chat` 会话，确认官方预设的工具集/上下文没有被本插件改动。

## 署名

首次提交（初始发布）的作者栏署名为 DeepSeek（AI 编程助手），由 NikolayCoco 提交和维护。本项目是第三方插件，不是 DeepSeek 官方项目。

## 许可

MIT，见 [LICENSE](LICENSE)。第三方模型名称与二创形象来自各自社区，本项目和任何厂商均无隶属或官方授权关系。
