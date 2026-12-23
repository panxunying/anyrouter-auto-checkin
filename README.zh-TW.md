# AnyRouter & 多站自動簽到

[简体中文](README.md) · **繁體中文** · [English](README.en.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [ภาษาไทย](README.th.md) · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-%E8%AB%96%E5%A3%87-ff9900?style=flat-square" alt="Tokenhub FREE 社群"></a>
  <a href="https://panxunying.github.io/ai-coding-welfare/zh-TW/"><img src="https://img.shields.io/badge/%E5%B0%8E%E8%A6%BD-AI%20Coding%20%E5%85%8D%E8%B2%BB%E9%A1%8D%E5%BA%A6-22d3ee?style=flat-square" alt="AI Coding 免費額度導覽"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare/blob/main/README.zh-TW.md"><img src="https://img.shields.io/badge/%E9%85%8D%E5%A5%97%E5%84%B2%E5%AD%98%E5%BA%AB-ai--coding--welfare-7c5cff?style=flat-square" alt="ai-coding-welfare 儲存庫"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/Bilibili-%E7%A4%BA%E7%AF%84%E8%88%87%E6%9B%B4%E6%96%B0-fb7299?style=flat-square" alt="Bilibili 頻道"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="Latest Release"></a>
</p>

一款為 [**AI Coding 免費額度導覽**](https://github.com/panxunying/ai-coding-welfare/blob/main/README.zh-TW.md)（[GitHub Pages](https://panxunying.github.io/ai-coding-welfare/zh-TW/) · [直連鏡像站](https://ai.6659993.xyz/zh-TW/)）打造的開源配套自動簽到 Chrome / Edge 瀏覽器擴充功能（Manifest V3）。

它沿用瀏覽器內已登入的工作階段，每日自動完成以下 **9 個站點** 的簽到與額度入帳核對，並提供與主站一致的 **16 種語言完整在地化**（简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia）：

1. **AnyRouter**（`https://anyrouter.top/profile`，北京時間 UTC+8 `00:00` 重置 · [註冊與設定指南](https://panxunying.github.io/ai-coding-welfare/zh-TW/sites/anyrouter/)）
2. **OmniAi**（`https://sub.omniai.cc/custom/daily-checkin`，UTC+8 `00:00` 重置 · [註冊與設定指南](https://panxunying.github.io/ai-coding-welfare/zh-TW/sites/omniai/)）
3. **星馳API（Xingchi API）**（`https://xingchiapi.com/dashboard`，UTC+8 `00:00` 重置 · [註冊與設定指南](https://panxunying.github.io/ai-coding-welfare/zh-TW/sites/xingchi/)）
4. **ChatflowsAI**（`https://ai.chatflowsai.com/custom/daily-checkin`，UTC+8 **`12:00`** 重置 · [註冊與設定指南](https://panxunying.github.io/ai-coding-welfare/zh-TW/sites/chatflowsai/)）
5. **AgentRouter**（`https://agentrouter.org/console`，UTC+8 `00:00` 重置 · [註冊與設定指南](https://panxunying.github.io/ai-coding-welfare/zh-TW/sites/agentrouter/)；該站每日須登出後重新登入才會發放 `$25`——可選擇在本機擴充功能彈出視窗中儲存信箱/密碼，執行前會先檢查當日紀錄以避免無謂登出）
6. **輕享AI（QingXiang AI）**（`https://gogo.aiqingxiang.xyz/check-in`，UTC+8 `00:00` 重置；沿用 Sub2API 登入工作階段自動簽到，支援每日連簽遞增獎勵）
7. **KEY RUO（Telegram 機器人）**（`https://web.telegram.org/k/#@keyruobot`，UTC+8 `00:00` 重置 · [註冊與設定指南](https://panxunying.github.io/ai-coding-welfare/zh-TW/sites/keyruo/)；沿用 Chrome 中已登入的 Telegram Web，於背景自動開啟 `@keyruobot` 對話並點擊「每日签到」，每日 `+100` 積分、連簽 3 天起 `+300` 積分）
8. **AI福利站（APIFuli）**（`https://apifuli.com/checkin`，UTC+8 `00:00` 重置；沿用 Sub2API 登入工作階段自動領取每日連簽獎勵並核對餘額入帳）
9. **賈維斯（Jarvis）**（`https://jarvisai.to/custom/perks`，UTC+8 `00:00` 重置 · [註冊與設定指南](https://panxunying.github.io/ai-coding-welfare/zh-TW/sites/jarvis/)；沿用 Sub2API 登入工作階段自動領取每日連簽額度 `$300–$420` 並核對餘額入帳）

> [!TIP]
> **🔗 相關連結**
> - 🌐 **AI Coding 免費額度導覽（GitHub Pages）**：<https://panxunying.github.io/ai-coding-welfare/zh-TW/>
> - 💬 **Tokenhub FREE 社群**：<https://ai.6659993.xyz/>（評價與討論）
> - ⚡ **直連鏡像站（中國大陸免翻牆直連）**：<https://ai.6659993.xyz/zh-TW/>（每 6 小時自動更新 15+ 服務可用狀態）
> - ⭐ **主導覽開源儲存庫**：<https://github.com/panxunying/ai-coding-welfare/blob/main/README.zh-TW.md>
> - 📺 **Bilibili 頻道與示範影片（簡體中文）**：[頻道主頁](https://space.bilibili.com/430355212) · [導覽總覽介紹 (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **專案交流 QQ 群**：`1121553067`（[加入 QQ 群](https://qm.qq.com/q/wPrVbwIKs2)）

## 多語言支援

與主專案 `ai-coding-welfare` 保持一致的 16 種語言範圍（選型依據與驗證規則詳見 [I18N.md](I18N.md)）：

- **擴充功能中繼資料（`_locales`）**：自動跟隨 Chrome / Edge 瀏覽器介面語言，完整支援 `zh_CN`、`zh_TW`、`en`、`es`、`pt_BR`、`de`、`fr`、`ja`、`ko`、`hi`、`ar`、`ru`、`uk`、`tr`、`th` 與 `id`（其他瀏覽器語言預設回退為 `en`）。
- **彈出視窗介面與工具列提示**：預設跟隨瀏覽器介面語言，並於彈出視窗頂部內建即時 `🌐` 語言切換器，無須重新載入擴充功能即可立即切換語言。
- **提醒**：上游網站本身的頁面介面，以及部分直接由上游伺服器回傳的原始錯誤訊息，仍可能以簡體中文顯示。

## 下載與安裝

- **GitHub Releases**：[Releases Latest](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)
- **直連鏡像站下載**：[anyrouter-auto-checkin.zip](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)

1. 下載 `anyrouter-auto-checkin.zip` 並解壓縮。
2. 在 Chrome 開啟 `chrome://extensions`，或在 Edge 開啟 `edge://extensions`。
3. 開啟右上角的 **「開發人員模式」**，點擊 **「載入未封裝項目」**（若由舊版升級，請將新檔案覆寫至原資料夾後，直接點擊擴充功能卡片上的 **重新載入 ↻** 按鈕，即可保留既有本機歷史紀錄）。
4. 在同一個瀏覽器設定檔中登入你想簽到的各個站點（最新邀請獎勵與註冊條件可參考 [AI Coding 免費額度導覽](https://panxunying.github.io/ai-coding-welfare/zh-TW/)）。
5. 點擊擴充功能圖示：頂部可切換介面語言或點擊 **「全部簽到」**，點選任意站點卡片即可檢視簽到前後餘額與每日額度紀錄，亦可針對單一站點開關自動簽到。

## 排程與重置規則

- 午夜 `00:00` 重置的站點（AnyRouter、OmniAi、星馳API、AgentRouter、輕享AI、KEY RUO、AI福利站、賈維斯）會依所設定的 **「簽到時間」**（北京時間 UTC+8，預設 `00:10`）執行。若電腦休眠或關閉瀏覽器而錯過時間，將於啟動瀏覽器或造訪該網站時自動補簽。
- **ChatflowsAI** 每日北京時間 `12:00`（UTC+8）重置週期：若你設定的簽到時間早於 `12:00`（例如 `00:10` 或 `10:01`），擴充功能會在上午先完成其餘站點簽到，並於 **`12:01`** 自動執行 ChatflowsAI（若休眠則於喚醒後自動補簽）。
- 主機權限嚴格限定於上述 9 個網域。工作階段 Cookie 與 `Bearer` 權杖僅在各站點頁面上下文中使用，絕不複製至擴充功能儲存空間或傳送給任何第三方。

## 開發與驗證

```sh
npm test
npm run check
npm run package
```
