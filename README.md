<img src="src/web/icon-180.png" width="76" alt="兔不乖">

# 兔不乖自媒体助手

在自己的电脑上管理视频分发、发布日历、粉丝和作品数据。支持飞书通知和自有站点的转化分析。

[安装向导](agent-install.md) · [常见问题](docs/faq.md) · [发布 Skill](skills/tubuguai-publish/SKILL.md) · [发布引擎](engine/README.md)

![兔不乖自媒体助手 · 演示数据](docs/dashboard.png)

[手机预览](docs/mobile.png) · [作品库预览](docs/archive.png) · [登录预览](docs/login.png) · [Sylvia 视觉素材及授权说明](docs/brand.md)

## 快速体验

在 Mac 上双击「演示.command」，或在本目录执行 `node src/demo.mjs`，然后打开 [演示看板](http://localhost:8788/?key=demo)。演示使用模拟数据，按 Control+C 停止。

## 正式使用

准备 Node.js 22.5 或更高版本和 Chrome。项目在当前目录使用，建议先放到固定位置。

1. 在项目目录运行 `node src/init.mjs`，按提示配置发布目录和登录选项。Windows 也可以在 PowerShell 运行 `.\scripts\install-windows.ps1`，生成双击启动器。
2. 使用向导显示的地址打开本地看板。未开启自启时，可运行 `node src/hub.mjs daemon` 启动服务。
3. 只登录要使用的平台，在系统页停用其他平台。已发布的作品可用 `node src/hub.mjs adopt <工程目录>` 登记。
4. 使用 [发布 Skill](skills/tubuguai-publish/SKILL.md) 准备成片、封面及文案，校验后加入日历。实际发布前确认目标账号、时间和内容。

**内置发布引擎 0.5.1** 支持 B 站、抖音、小红书、视频号、YouTube、X、Instagram。前四家需要手动点击发布，后三家可能自动提交。Threads、快手、知乎及自有站点上传要另外配置兼容引擎。文中有关可选平台的说明仅对已接入的平台生效。

## 工作台

从顶部导航切换页面。电脑端向下滚动时，导航会留在顶部。先看发布进度，点「待确认」或「需处理」直接打开对应的作品。数量按作品统计，同一期在不同平台遇到两种情况时会同时出现在两组里。

选中一期，左侧显示发布进度或播放数据，右侧查看 7 天或 30 天粉丝走势。下方的平台表现会跟着换期，支持按粉丝总量、今日净增或近 7 天净增排序。需要轮播时点「开启轮播」，手动选中一期就会停下。

## 它做什么

- **发布**：读 NAS 上的一期发布工程（成片、封面、各平台文案、定时），按批次在专用 Chrome 里填好各平台上传页。
  - X、YouTube、Instagram、自有站点：回读文案和定时一致后自动提交，只点一次。
  - B站、抖音、小红书、视频号：**填好就停**，等你自己点「发布 / 定时发布」，守护进程巡检时提醒，同一期的提醒至少间隔 20 分钟。启用了快手时同样只填写、由你点发布。
  - 防重：库里已经到位的平台不再跑；同一期同时只有一个进程能上传（另一个 `hub run` / `hub submit` 会停下来）。X 定时列表、YouTube Studio、Instagram、Threads、站点后台已有同名的不再传。这些查重如果失败（网络、页面没读到、平台异常），该平台停在「待你点发布」并写明原因，不会当成没有重复继续上传；确认线上没有重复后，用 `hub run <目录> --force` 重跑。
- **流量和粉丝**：每天上午采一次各期在各平台的播放和互动、各平台粉丝数；新一期头三天每 6 小时采一次。「账号作品」能单独查看 B站、抖音、小红书现有作品，不用登记发布工程。点「采集账号流量」或运行 `node src/hub.mjs metrics-accounts`；直连模式会自动启动专用 Chrome，首次需先登录。可在 `config.json` 中设置 `"accountTrafficAuto": true`，随每天的流量日报采集。失败时保留上次成功数据。
  - B站副号可在 `bilibiliAccounts` 配置（例如 `[{ "id": "second", "name": "副号" }]`）。副号需要 `direct` 模式并使用独立的调试端口和 Chrome 登录目录（默认按 ID 分配，亦可显式设置 `chromePort`、`chromeProfile`）。可填 `uid` 防止登错号；首次成功采集后也会校验历史归属。副号不参与发布。
- **转化（可选）**：接上自有站点后，看注册、会员、订单、收入从哪个渠道、哪一期来。
- **日历**：上周到未来两周，已发布、已定时、等你点、计划中的期一眼看清。
- **作品库**支持按标题、简称或期数搜索，按播放量或期数排序。打开作品可查看封面、文案快照、平台链接和过程日志。
- **复盘（数据分析）**：每期发布后第 1/3/7 天自动出复盘卡片：各平台占比、互动率、和上一期同龄对比（第 N 天对第 N 天）、期间涨粉、带来的注册；每周一出周报。网页单期页有同一份复盘表，转化页有每期转化漏斗（播放 → 注册 → 会员 → 收入）。
- **飞书通知**：开跑、每个平台到位、异常、等你点发布、定时被平台改掉、每日日报、复盘和周报，都是带颜色的卡片。webhook 和「飞书验证码登录」开关可以在网页「系统 → 集成」里编辑、测试，保存即生效。
- **平台管理**：网页「系统 → 平台」列出每个平台的登录状态（体检结果），掉线了点「去登录」只打开这一家的后台，在跑兔不乖自媒体助手的那台 Mac 上用专用 Chrome 扫码；「全部检查」就是一次体检。不用的平台可以停用（不体检、不发布、不采粉丝），会写进 `config.json` 的 `disabled`。同一个平台登多个账号、在网页里嵌扫码做不到：登录态在专用 Chrome 的 profile 里，一个平台只有一份。

### 本地档案审核

在「作品库」打开一期后，在「查看或编辑本地档案」可填写视频系列、期数及审核备注，或保存修改后的本地文案。使用时须设置网页访问口令或启用登录。没有填写系列或期数的历史记录仍可使用；原始文案保留在原来的档案栏目。

这些修改只存到本地档案，不会改写发布工程和原始存档，也不会更新任何平台上的作品。「恢复原文案」清除该平台的本地修改，点击保存后生效。

## 各平台的坑（实战总结）

- **国内四家由你自己点最终发布**。自动化只负责填写和核对，最后一下人点，降低风控风险。快手启用后也一样，只填写不发布。
- **小红书只走最保守的路**：只读页面上已经渲染的内容、像人一样滚动和点击，不在页面里直接调它的接口，低频。
- **同一条视频每个平台只上传一次**，反复重传最容易触发风控；中控的防重就是为这个。
- **视频号的定时可能被改**：表单回读是对的，提交后平台记成别的时间（遇到过 +2 小时）。`sync` 会拿平台记录的定时和计划比对，不一致发 ⚠️ 卡片。
- **YouTube 上传对话框被关掉**时，视频可能已经排好定时；中控会先查 Studio 列表再下结论。
- **成片必须 faststart**（moov 在文件头），否则小红书报「无视频流信息」、抖音不出表单；校验会拦。
- **专用 Chrome 卡死**：用 `curl 127.0.0.1:9333/json/close/<id>` 关掉卡住的标签页，不会触发「离开此网站」确认。

<details>
<summary><b>命令</b></summary>

```bash
node src/hub.mjs login [--only bilibili,channels]   # 打开专用 Chrome 登录页（不带 --only = 全开；网页「系统 → 平台」按平台打开）
node src/hub.mjs doctor [--only a,b] [--quiet]      # 体检登录态，结果给网页用；--quiet 不发飞书
node src/hub.mjs plan [工程目录]            # 登记进分发计划（不带目录 = 扫描 rootPath）
node src/hub.mjs run <工程目录> [--only x,zsz] [--force] [--now]   # 发一期；--now 让站点课程立即上线（默认推迟到定时前 30 分钟）
node src/hub.mjs status [id] [--logs]
node src/hub.mjs sync <id> [--only a,b]     # 取链接，写 发布记录.json，回填发布素材 md 的「已发布」行
node src/hub.mjs mark <id> <平台> <状态> [备注] [--url 链接]   # 手动改状态（平台认不出时用）
node src/hub.mjs adopt <工程目录>            # 登记一期已经发过的（不上传），按标题取链接
node src/hub.mjs metrics [id]               # 采发布工程流量并发日报
node src/hub.mjs metrics-accounts [--skip a,b] # 只读采集已发布的账号作品
node src/hub.mjs metrics-login bilibili@second # 在专用 Chrome 里打开 B站副号登录页
node src/hub.mjs followers                  # 采粉丝
node src/hub.mjs review <id> [天数] [--notify]   # 看某期发布 N 天的复盘（守护进程会在第 1/3/7 天自动发）
node src/hub.mjs weekly [--notify]          # 上周周报（守护进程每周一自动发）
node src/hub.mjs board                      # 同步到飞书多维表格（可选）
node src/hub.mjs daemon                     # 常驻（install-launchd.sh 装的就是它）
```

</details>

<details>
<summary><b>配置要点（config.json）</b></summary>

| 项 | 说明 |
|---|---|
| `plugin` | `bundled`（默认）使用本地引擎。其他模式见 [引擎说明](engine/README.md) |
| `rootPath` / `nasUrl` | 发布工程根目录；NAS 掉线或被挂到「…-1」时守护进程会自己卸掉重挂 |
| `batches` | 上传批次。一次传太多平台会互相抢带宽导致超时，建议国内两两一批。快手默认不启用，接入对应引擎后加进批次（并放进 `manual`），例如 `["kuaishou"]` |
| `auto` / `manual` | 自动提交 / 等你点发布的平台 |
| `schedules.sales` / `schedules.daemon` | 小鹅通同步和守护巡检各自默认每 60 分钟运行。在「系统 → 自动调度」分别选择间隔分钟数或每日的北京时间，保存后生效；发布前登录检查与计划发现不受例行巡检时间限制 |
| `keepAlive` | 容易掉登录的平台（视频号），定时刷一下保活 |
| `disabled` | 停用的平台（如 `["instagram"]`）：不体检、不打开登录页、不发布、不采粉丝。网页「系统 → 平台」里也能开关 |
| `bilibiliAccounts` | 可选的 B 站采集账号配置；这项配置不改变发布账号或发布流程 |
| `site` | 自有站点，可选，见下 |
| `board` | 飞书多维表格看板，可选 |
| `web.key` | 网页口令，所有页面和接口没有口令一律 401。不写进守护进程日志、`data/tunnel.json` 和飞书 |
| `web.host` | 网页监听地址，默认 `127.0.0.1`（只本机）。改成 `0.0.0.0` 才对局域网开放。远程访问走隧道，并打开下面的 Cloudflare Access 或飞书验证码 |

多账号采集配置示例（可选）：

```json
"bilibiliAccounts": [
  { "id": "default", "name": "主号", "uid": "123456", "enabled": true },
  { "id": "second", "name": "副号", "uid": "234567", "enabled": true }
]
```

`default` 始终继承现有的 `chromePort` 和 `chromeProfile`；未填写时仍使用默认账号。副号默认使用独立端口和登录目录，也可用 `chromePort`、`chromeProfile` 单独指定，不能与其他账号重复。用户 ID（UID）用字符串填写。将 `bilibili` 放进 `disabled` 会停用整个 B 站；仅停用副号则把该账号的 `enabled` 设为 `false`。这里仅定义配置，实际按账号采集需要对应的采集功能。

</details>

<details>
<summary><b>接入小鹅通销售看板（可选）</b></summary>

在本地 `config.json` 中配置店铺，然后重启兔不乖自媒体助手。将 `shopName` 填为后台显示的完整店铺名。

```json
{
  "site": {
    "provider": "xiaoe",
    "enabled": true,
    "name": "小鹅通",
    "shopName": "你的店铺名称",
    "base": "https://admin.xiaoe-tech.com",
    "adminPath": "/t/merchant/index"
  }
}
```

运行 `node src/hub.mjs login --only zsz`，在兔不乖自媒体助手专用 Chrome 中登录并进入店铺。运行 `node src/hub.mjs board` 首次同步，随后可在工作台和「销售」查看当天、近 7 天、近 30 天的支付、退款、订单及最近 10 笔订单。默认每 60 分钟更新当日销售和最近订单。每天第一次成功同步时，按北京时间补齐最近 30 个完整自然日。要提前查看最新订单，可在「系统 → 收入来源」手动同步。订单仅保存编号、商品、金额、状态和下单时间。销售模式下，小鹅通不参与课程发布。

已结束日期的退款来自每日统计。需要当天退款时，可在 `site.refundQuery` 中填写当前店铺后台「退款趋势图」查询的 JSON 请求体（只需请求体，无需请求头或 Cookie）。同步时会自动替换日期，按「退款金额」字段取值。缺少当天报表或数据时，退款和支付净额显示为「–」。每个销售数据库绑定一家店铺，换店时请使用单独的 `TUBUGUAI_DB` 数据库路径。

</details>

<details>
<summary><b>接入你自己的站点（可选，二次开发）</b></summary>

不配 `config.site` 就整块关掉，网页上不显示站点卡片，「转化」页只说明怎么接。要看转化：

1. 发布 skill 会在 B站、YouTube、X 的链接上带 `utm_campaign=<主题>-<序号>`；你的站点记下访客第一次带来的这个参数，注册和下单时一起存。
2. 站点提供两个只读接口给兔不乖自媒体助手（用专用 Chrome 里的管理员登录态去调），字段见 [`src/site.mjs`](src/site.mjs) 顶部注释。
3. 在 `config.site` 里填站点地址和接口路径。也可以直接在网页「系统 → 集成」里编辑、点「测试连接」，保存即生效（不用重启守护进程）。

你的站结构不同，改 `src/site.mjs` 和转化页即可。

</details>

<details>
<summary><b>远程访问（可选）</b></summary>

`scripts/install-launchd.sh --tunnel` 会装一个 cloudflared 隧道，地址推到飞书。

- **固定域名（推荐）**：域名交给 Cloudflare 后，跑 `cloudflared tunnel login`、`cloudflared tunnel create tubuguai`、`cloudflared tunnel route dns tubuguai tubuguai.你的域名`，在 `config.json` 里加 `"tunnel": { "name": "tubuguai", "hostname": "tubuguai.你的域名" }`。地址永远不变，建议再在 Cloudflare Zero Trust 里给它加一层邮箱验证码登录（Access → Self-hosted 应用），然后在 `config.json` 的 `web.access` 填团队域名和应用的 AUD Tag：兔不乖自媒体助手会验证 Access 签发的登录凭证，手机上输邮箱收验证码就能进，不用再带 `?key=`。
- **飞书验证码登录（推荐，零配置）**：`config.json` 的 `web` 里加 `"login": "feishu"`。远程打开兔不乖自媒体助手会先到登录页，点「发送验证码」，6 位码推到飞书群，输入后这台设备记住 30 天；验证码 5 分钟有效、只能用一次、错 5 次作废，60 秒内只能发一次。`?key=` 口令仍可用作备用。飞书 webhook 和这个开关也能在网页「系统 → 集成」里编辑、点「测试发送」，保存即生效。
- **快速隧道（默认）**：不配 `tunnel` 时用 `https://xxx.trycloudflare.com`，不用账号，但每次重启地址都会变。
- 飞书里的「打开兔不乖自媒体助手」和 `data/tunnel.json` 只保存隧道地址，**不带 `?key=`**。没开 Access 或飞书验证码时，这条链接打开后仍要口令，口令只在本机 `config.json`。

</details>

## 手机小组件（可选）

iPhone 桌面 / 锁屏常驻显示全平台粉丝、今日涨粉、最新一期播放、站点近 7 天注册和收入，点一下打开兔不乖自媒体助手。

1. `config.json` 的 `web` 里加 `"widgetToken": "<一串随机字符>"`（只读口令，只能读 `/api/widget` 的汇总数字）；想在小组件上显示头像和署名，再加 `"avatar": "data/avatar.jpg"`、`"owner": "你的名字"`（中号、大号还会显示最新一期封面）
2. 手机上登录兔不乖自媒体助手后打开 `/widget`，按页面提示装 [Scriptable](https://apps.apple.com/app/scriptable/id1405459188)、复制脚本（地址和口令已填好）。复制的是一个加载器：每次刷新从兔不乖自媒体助手的 `/api/widget/code` 拉最新的 `scripts/widget/tubuguai-widget.js` 来运行，以后改样式手机上自动生效，拉不到就用上次存下的那份
3. 桌面添加 Scriptable 小组件（小 / 中 / 大），锁屏也可以加（长条 / 圆形 / 单行），Script 选它

另外，Safari 里「分享 → 添加到主屏幕」可以把兔不乖自媒体助手当 App 用（全屏、带兔子图标）。

### 兔不乖桌面屏（桌面小屏，可选）

一块 ESP32-C3 小屏放在桌上常亮：全网粉丝、各平台涨粉、最新一期播放、站点注册和收入（收入页带按键密码），和手机小组件用同一个只读口令。固件、刷机和配网说明在 [`devices/tubuguai-card`](devices/tubuguai-card/)；最省事的是把那个目录丢给你的 Agent，说「照着 AGENT_INSTALL.md 帮我装兔不乖桌面屏」。

## 数据和许可

内部帮助、使用手册和安装流程都随项目提供。登录与创作数据保存在本机，平台操作会连接各平台。配置飞书或站点后会连接相应服务。不要分享配置文件、浏览器资料、日志和数据库。

主程序沿用 [MIT 许可](LICENSE)，内置发布引擎附有 [Apache 2.0 许可](engine/LICENSE)。请保留原有版权声明。代码许可不涵盖兔不乖角色、标志和形象素材，详见[品牌素材使用说明](docs/brand.md)。
