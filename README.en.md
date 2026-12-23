# AnyRouter & Multi-Site Auto Check-in

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · **English** · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [ภาษาไทย](README.th.md) · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-Forum-ff9900?style=flat-square" alt="Tokenhub FREE Forum"></a>
  <a href="https://panxunying.github.io/ai-coding-welfare/en/"><img src="https://img.shields.io/badge/Directory-AI%20Coding%20Free%20Credits-22d3ee?style=flat-square" alt="AI Coding Free Credits Directory"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare/blob/main/README.en.md"><img src="https://img.shields.io/badge/Companion%20Repo-ai--coding--welfare-7c5cff?style=flat-square" alt="ai-coding-welfare repository"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/Bilibili-Demos%20%26%20Updates-fb7299?style=flat-square" alt="Bilibili Channel"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="Latest Release"></a>
</p>

A Chrome / Edge browser extension (Manifest V3) built as the open-source companion auto-check-in tool for the [**AI Coding Free Credits Directory**](https://github.com/panxunying/ai-coding-welfare/blob/main/README.en.md) ([GitHub Pages](https://panxunying.github.io/ai-coding-welfare/en/) · [Direct Mirror](https://ai.6659993.xyz/en/)).

It reuses your signed-in browser sessions to automatically perform daily check-ins and verify quota increases across **9 supported sites**, with full **16-language localization** matching the main directory (简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia):

1. **AnyRouter** (`https://anyrouter.top/profile`, resets at `00:00` Beijing Time / UTC+8 · [Signup & setup guide](https://panxunying.github.io/ai-coding-welfare/en/sites/anyrouter/))
2. **OmniAi** (`https://sub.omniai.cc/custom/daily-checkin`, resets at `00:00` UTC+8 · [Signup & setup guide](https://panxunying.github.io/ai-coding-welfare/en/sites/omniai/))
3. **Xingchi API (星驰API)** (`https://xingchiapi.com/dashboard`, resets at `00:00` UTC+8 · [Signup & setup guide](https://panxunying.github.io/ai-coding-welfare/en/sites/xingchi/))
4. **ChatflowsAI** (`https://ai.chatflowsai.com/custom/daily-checkin`, resets at **`12:00`** UTC+8 · [Signup & setup guide](https://panxunying.github.io/ai-coding-welfare/en/sites/chatflowsai/))
5. **AgentRouter** (`https://agentrouter.org/console`, resets at `00:00` UTC+8 · [Signup & setup guide](https://panxunying.github.io/ai-coding-welfare/en/sites/agentrouter/); requires signing out and back in daily to grant `$25` — you can optionally save your email/password locally inside the extension popup, and it checks today's activity log first to avoid unnecessary logouts)
6. **QingXiang AI (轻享AI)** (`https://gogo.aiqingxiang.xyz/check-in`, resets at `00:00` UTC+8; Sub2API check-in with daily streak bonuses)
7. **KEY RUO (Telegram Bot)** (`https://web.telegram.org/k/#@keyruobot`, resets at `00:00` UTC+8 · [Signup & setup guide](https://panxunying.github.io/ai-coding-welfare/en/sites/keyruo/); reuses your signed-in Telegram Web session in Chrome to open `@keyruobot` in the background and click Daily Check-in for `+100` pts/day, `+300` pts/day after a 3-day streak)
8. **APIFuli (AI福利站)** (`https://apifuli.com/checkin`, resets at `00:00` UTC+8; Sub2API daily streak check-in with automatic balance verification)
9. **Jarvis (贾维斯公益站)** (`https://jarvisai.to/custom/perks`, resets at `00:00` UTC+8 · [Signup & setup guide](https://panxunying.github.io/ai-coding-welfare/en/sites/jarvis/); Sub2API daily streak check-in claiming `$300–$420`/day with automatic balance verification)

> [!TIP]
> **🔗 Related Links**
> - 🌐 **AI Coding Free Credits Directory (GitHub Pages)**: <https://panxunying.github.io/ai-coding-welfare/en/>
> - 💬 **Tokenhub FREE Forum**: <https://ai.6659993.xyz/> (Reviews & discussion)
> - ⚡ **Direct Mirror (Fast access in Mainland China)**: <https://ai.6659993.xyz/en/> (auto-refreshes 15+ providers every 6 hours)
> - ⭐ **Main Directory Repository**: <https://github.com/panxunying/ai-coding-welfare/blob/main/README.en.md>
> - 📺 **Bilibili Channel & Demo Video (Chinese)**: [Channel](https://space.bilibili.com/430355212) · [Directory Overview (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **QQ Community Group**: `1121553067` ([Join QQ Group](https://qm.qq.com/q/wPrVbwIKs2))

## Multi-Language Support

Matches the localization scope of `ai-coding-welfare` (see [I18N.md](I18N.md) for rationale and validation rules):

- **Extension metadata (`_locales`)**: Automatically follows your Chrome / Edge UI language across `zh_CN`, `zh_TW`, `en`, `es`, `pt_BR`, `de`, `fr`, `ja`, `ko`, `hi`, `ar`, `ru`, `uk`, `tr`, `th`, and `id` (other browser languages default to `en`).
- **Popup UI & toolbar tooltip**: Defaults to your browser UI language, and includes a live `🌐` language switcher right in the popup header so you can switch languages instantly without reloading the extension.
- **Note**: Upstream website interfaces and raw error messages returned directly by upstream servers may remain in Chinese.

## Download & Installation

- **GitHub Releases**: [Releases Latest](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)
- **Direct Mirror Download**: [anyrouter-auto-checkin.zip](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)

1. Download `anyrouter-auto-checkin.zip` and extract it.
2. Open `chrome://extensions` in Chrome, or `edge://extensions` in Edge.
3. Enable **Developer mode** in the top-right corner and click **Load unpacked** (if upgrading an existing install, overwrite the files in the same folder and click the **Reload ↻** button on the extension card to preserve your local history).
4. Sign in to the sites you want to check in within the same browser profile (see the [AI Coding Free Credits Directory](https://panxunying.github.io/ai-coding-welfare/en/) for latest invite bonuses and registration rules).
5. Click the extension icon: switch language or click **Check All** at the top, select any site card to inspect before/after balances and daily quota history, or toggle auto check-in per site.

## Schedule & Reset Rules

- Midnight-reset sites (AnyRouter, OmniAi, Xingchi API, AgentRouter, QingXiang AI, KEY RUO, APIFuli, Jarvis) run at the configured **Check-in time** (Beijing Time / UTC+8, default `00:10`). If your computer was asleep or the browser was closed, check-ins automatically catch up on startup or when visiting the site.
- **ChatflowsAI** resets daily at `12:00` Beijing Time (UTC+8): if your configured time is earlier than `12:00` (e.g. `00:10` or `10:01`), the extension completes the other sites in the morning and automatically runs ChatflowsAI at **`12:01`** (catching up after wake if asleep).
- Host permissions are strictly scoped to the 9 domains listed above. Session cookies and `Bearer` tokens are used exclusively inside each site's page context and are never copied to extension storage or sent to any third party.

## Development & Verification

```sh
npm test
npm run check
npm run package
```
