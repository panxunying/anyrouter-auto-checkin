# AnyRouter & 多站自动签到

**简体中文** · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [ภาษาไทย](README.th.md) · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-%E8%AE%BA%E5%9D%9B-ff9900?style=flat-square" alt="Tokenhub FREE 论坛"></a>
  <a href="https://ai.6659993.xyz/guide/"><img src="https://img.shields.io/badge/%E7%A6%8F%E5%88%A9%E7%AB%99-%E5%9B%BD%E5%86%85%E7%9B%B4%E8%BF%9E%E9%95%9C%E5%83%8F-22d3ee?style=flat-square" alt="福利站国内直连镜像"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare"><img src="https://img.shields.io/badge/%E9%85%8D%E5%A5%97%E5%AF%BC%E8%88%AA-ai--coding--welfare-7c5cff?style=flat-square" alt="AI Coding 福利站导航"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/B%E7%AB%99-%E6%BC%94%E7%A4%BA%E4%B8%8E%E6%9B%B4%E6%96%B0-fb7299?style=flat-square" alt="B站主页"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="Latest Release"></a>
</p>

Chrome / Edge 扩展（Manifest V3），为 [**AI Coding 福利站导航**](https://github.com/panxunying/ai-coding-welfare)（[国内免梯子直连镜像](https://ai.6659993.xyz/guide/) · [GitHub Pages 主站](https://panxunying.github.io/ai-coding-welfare/)）的配套开源自动签到工具。

在浏览器内沿用已登录会话，每日自动完成以下 **9 个站点** 的签到与额度到账核对，并支持与主站一致的 **16 种语言**（简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia）：

1. **AnyRouter**（`https://anyrouter.top/profile`，北京时间 `00:00` 重置 · [注册与配置指南](https://ai.6659993.xyz/sites/anyrouter/)）
2. **OmniAi**（`https://sub.omniai.cc/custom/daily-checkin`，北京时间 `00:00` 重置 · [注册与配置指南](https://ai.6659993.xyz/sites/omniai/)）
3. **星驰API公益站**（`https://xingchiapi.com/dashboard`，北京时间 `00:00` 重置 · [注册与配置指南](https://ai.6659993.xyz/sites/xingchi/)）
4. **ChatflowsAI**（`https://ai.chatflowsai.com/custom/daily-checkin`，北京时间 **`12:00`** 重置 · [注册与配置指南](https://ai.6659993.xyz/sites/chatflowsai/)）
5. **AgentRouter**（`https://agentrouter.org/console`，北京时间 `00:00` 重置 · [注册与配置指南](https://ai.6659993.xyz/sites/agentrouter/)；该站需退出重登才发放 `$25`，可在本机扩展弹窗中单独保存邮箱/密码，执行前先核对当日签到日志避免无谓登出）
6. **轻享AI**（`https://gogo.aiqingxiang.xyz/check-in`，北京时间 `00:00` 重置；连签奖励逐日递增，沿用 Sub2API 登录会话自动签到并核对到账）
7. **KEY RUO（Telegram 机器人）**（`https://web.telegram.org/k/#@keyruobot`，北京时间 `00:00` 重置 · [注册与配置指南](https://ai.6659993.xyz/sites/keyruo/)；沿用浏览器内已登录的 Telegram Web，在后台自动打开 `@keyruobot` 对话并点击「每日签到」按钮，每天 `+100` 积分、连签 3 天起 `+300` 积分）
8. **AI福利站**（`https://apifuli.com/checkin`，北京时间 `00:00` 重置；沿用 Sub2API 登录会话自动领取每日连签奖励并核对余额到账）
9. **贾维斯（贾维斯公益站）**（`https://jarvisai.to/custom/perks`，北京时间 `00:00` 重置 · [注册与配置指南](https://ai.6659993.xyz/sites/jarvis/)；沿用 Sub2API 登录会话自动领取每日连签额度 `$300–$420` 并核对余额到账）

> [!TIP]
> **🔗 相关入口与生态联动**
> - 💬 **Tokenhub FREE 论坛**：<https://ai.6659993.xyz/>（站点评价、红黑榜和使用交流）
> - ⚡ **AI Coding 福利站国内直连镜像（免梯子）**：<https://ai.6659993.xyz/guide/>（每 6 小时自动探活更新 15+ 公益站/中转站）
> - 🌐 **AI Coding 福利站主站（GitHub Pages）**：<https://panxunying.github.io/ai-coding-welfare/>
> - ⭐ **AI Coding 福利站开源仓库**：<https://github.com/panxunying/ai-coding-welfare>
> - 📺 **B 站频道与演示视频**：[UP 主主页](https://space.bilibili.com/430355212) · [福利站实时榜介绍视频 (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **项目交流 QQ 群**：`1121553067`（[点击加入 QQ 群](https://qm.qq.com/q/wPrVbwIKs2)）

## 多语言支持

与主站 `ai-coding-welfare` 保持一致（详见 [I18N.md](I18N.md)）：

- **扩展名称与简介（Manifest `_locales`）**：自动跟随 Chrome / Edge 浏览器界面语言，支持 `zh_CN`、`zh_TW`、`en`、`es`、`pt_BR`、`de`、`fr`、`ja`、`ko`、`hi`、`ar`、`ru`、`uk`、`tr`、`th`、`id`（其他浏览器语言默认回退为英文）。
- **弹窗界面与徽章提示**：默认跟随浏览器语言，也可在扩展弹窗顶部的 `🌐` 语言选择器中随时手动切换并即时生效，无需重新加载扩展。

## 下载与安装

- **国内免梯子直连下载**：[anyrouter-auto-checkin.zip（镜像站托管）](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)
- **GitHub Releases 下载**：[Releases Latest](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)

1. 下载 `anyrouter-auto-checkin.zip` 并解压。
2. Chrome 打开 `chrome://extensions`；Edge 打开 `edge://extensions`。
3. 开启页面右上角的「开发者模式」，点击「加载已解压的扩展程序」（若已安装旧版，覆盖目录文件后直接点击扩展卡片右下角的 **刷新按钮 ↻** 即可保留原有历史记录升级）。
4. 在同一浏览器配置中分别登录上述需要签到的网站（尚未注册可在 [福利站镜像](https://ai.6659993.xyz/guide/) 查看各站最新邀请额度与注册说明）。
5. 点击扩展图标：顶部可切换界面语言或一键 **「全部签到」**，也可点击任意站点卡片查看该站点的签到前后余额、差额与历史日记录，或单独开关某个站点的自动签到。

## 定时与重置规则

- `00:00` 重置站点（AnyRouter、OmniAi、星驰API、AgentRouter、轻享AI、KEY RUO、AI福利站、贾维斯）按弹窗设定的「签到时间」（默认 `00:10`）执行；跨过时间后启动浏览器或进入网页会自动补签。
- **ChatflowsAI** 每天北京时间 `12:00` 重置周期：若你设定的签到时间早于 `12:00`（如 `00:10` 或 `10:01`），扩展会在上午先签完其余站点，并在 **`12:01`** 自动执行 ChatflowsAI 新一轮签到（若电脑在 `12:01` 休眠，唤醒后自动补签）。
- 仅申请上述 9 个域名的精确网站权限；会话 Cookie 与 `Bearer` 令牌仅在对应站点页面内使用，不传回扩展存储或任何第三方。

## 开发与验证

```sh
npm test
npm run check
npm run package
```
