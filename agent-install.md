# 兔不乖自媒体助手 · 本地安装

1. 在本目录检查 Node.js 版本（22.5 或更高）。无需克隆远程仓库，也无需安装 npm 依赖。
2. 只体验界面时，运行 `node src/demo.mjs` 并使用终端中的演示地址。不要将演示地址用于正式运营。
3. 正式使用时，在当前目录运行 `node src/init.mjs`。已有配置时先保留备份。根据实际需要选择自启和专用 Chrome 登录，站点、隧道、飞书均可选。请勿把访问口令或登录信息粘贴到对话中。
4. 在用户需要接入 AI 发布流程时，将 [发布 Skill](skills/tubuguai-publish/SKILL.md) 所在目录链接到对应客户端的 skills 目录。Codex 使用 ~/.codex/skills/tubuguai-publish。不要覆盖已有同名文件。
5. 需要检查真实账号时使用 `node src/hub.mjs doctor --only bilibili,xhs`，将平台列表换成要检查的平台。仅安装不需要提交任何作品。

详见 [使用说明](README.md) 和 [本地发布引擎](engine/README.md)。
