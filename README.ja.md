# AnyRouter & 複数サイト自動チェックイン

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **日本語** · [한국어](README.ko.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [ภาษาไทย](README.th.md) · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-%E3%83%95%E3%82%A9%E3%83%BC%E3%83%A9%E3%83%A0-ff9900?style=flat-square" alt="Tokenhub FREE フォーラム"></a>
  <a href="https://panxunying.github.io/ai-coding-welfare/ja/"><img src="https://img.shields.io/badge/%E3%83%8A%E3%83%93-AI%20Coding%20%E7%84%A1%E6%96%99%E3%82%AF%E3%83%AC%E3%82%B8%E3%83%83%E3%83%88-22d3ee?style=flat-square" alt="AI Coding 無料クレジット・ナビ"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare/blob/main/README.ja.md"><img src="https://img.shields.io/badge/%E6%9C%AC%E4%BD%93%E3%83%AA%E3%83%9D%E3%82%B8%E3%83%88%E3%83%AA-ai--coding--welfare-7c5cff?style=flat-square" alt="ai-coding-welfare リポジトリ"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/Bilibili-%E3%83%87%E3%83%A2%E3%81%A8%E6%9B%B4%E6%96%B0-fb7299?style=flat-square" alt="Bilibili チャンネル"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="最新リリース"></a>
</p>

[**AI Coding 無料クレジット・ナビ**](https://github.com/panxunying/ai-coding-welfare/blob/main/README.ja.md)（[GitHub Pages](https://panxunying.github.io/ai-coding-welfare/ja/) · [ダイレクトミラー](https://ai.6659993.xyz/ja/)）向けのオープンソース Chrome / Edge 拡張機能（Manifest V3）です。

ブラウザのログイン状態をそのまま活用し、下記 **9 サイト** の毎日自動チェックインと残高反映の確認を行います。本体サイトと同じ **16 言語**（简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia）に対応しています：

1. **AnyRouter**（`https://anyrouter.top/profile`、北京時間 UTC+8 `00:00` リセット · [登録・設定ガイド](https://panxunying.github.io/ai-coding-welfare/ja/sites/anyrouter/)）
2. **OmniAi**（`https://sub.omniai.cc/custom/daily-checkin`、UTC+8 `00:00` リセット · [登録・設定ガイド](https://panxunying.github.io/ai-coding-welfare/ja/sites/omniai/)）
3. **Xingchi API（星驰API）**（`https://xingchiapi.com/dashboard`、UTC+8 `00:00` リセット · [登録・設定ガイド](https://panxunying.github.io/ai-coding-welfare/ja/sites/xingchi/)）
4. **ChatflowsAI**（`https://ai.chatflowsai.com/custom/daily-checkin`、UTC+8 **`12:00`** リセット · [登録・設定ガイド](https://panxunying.github.io/ai-coding-welfare/ja/sites/chatflowsai/)）
5. **AgentRouter**（`https://agentrouter.org/console`、UTC+8 `00:00` リセット · [登録・設定ガイド](https://panxunying.github.io/ai-coding-welfare/ja/sites/agentrouter/)；このサイトはログアウト後に再ログインすることで `$25` が付与されます。拡張機能ポップアップのローカル領域にメール／パスワードを任意保存でき、実行前に当日ログを確認して不要なログアウトを防ぎます）
6. **QingXiang AI（轻享AI）**（`https://gogo.aiqingxiang.xyz/check-in`、UTC+8 `00:00` リセット；連続チェックインで報酬が増える Sub2API チェックインに対応）
7. **KEY RUO（Telegram ボット）**（`https://web.telegram.org/k/#@keyruobot`、UTC+8 `00:00` リセット · [登録・設定ガイド](https://panxunying.github.io/ai-coding-welfare/ja/sites/keyruo/)；Chrome 上のログイン済み Telegram Web を使い、`@keyruobot` の「每日签到」ボタンをバックグラウンドで自動クリックします）
8. **APIFuli（AI福利站）**（`https://apifuli.com/checkin`、UTC+8 `00:00` リセット；Sub2API ログインセッションを使い、毎日の連続チェックイン報酬取得と残高反映を確認します）
9. **Jarvis（贾维斯公益站）**（`https://jarvisai.to/custom/perks`、UTC+8 `00:00` リセット · [登録・設定ガイド](https://panxunying.github.io/ai-coding-welfare/ja/sites/jarvis/)；Sub2API ログインセッションを使い、毎日の連続チェックイン報酬 `$300–$420` の取得と残高反映を確認します）

> [!TIP]
> **🔗 関連リンク**
> - 🌐 **AI Coding 無料クレジット・ナビ（GitHub Pages）**：<https://panxunying.github.io/ai-coding-welfare/ja/>
> - 💬 **Tokenhub FREE フォーラム**：<https://ai.6659993.xyz/>（レビュー・掲示板）
> - ⚡ **ダイレクトミラー**：<https://ai.6659993.xyz/ja/>（15 以上のサービス稼働状況を 6 時間ごとに自動更新）
> - ⭐ **本体ナビリポジトリ**：<https://github.com/panxunying/ai-coding-welfare/blob/main/README.ja.md>
> - 📺 **Bilibili チャンネル・紹介動画（中国語）**：[チャンネル](https://space.bilibili.com/430355212) · [ライブランキング紹介 (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **プロジェクト交流 QQ グループ**：`1121553067`（[QQ グループに参加](https://qm.qq.com/q/wPrVbwIKs2)）

## 多言語対応

本体サイト `ai-coding-welfare` と同一の 16 言語に対応しています（方針と検証ルールは [I18N.md](I18N.md) を参照）：

- **拡張機能名・説明文（`_locales`）**：Chrome / Edge の表示言語に合わせて `zh_CN`、`zh_TW`、`en`、`es`、`pt_BR`、`de`、`fr`、`ja`、`ko`、`hi`、`ar`、`ru`、`uk`、`tr`、`th`、`id` に自動対応します（その他の言語では `en` が既定となります）。
- **ポップアップ UI・バッジツールチップ**：既定ではブラウザ言語に従い、ポップアップ上部の `🌐` 言語切替メニューから再読み込み不要で即座に切り替えられます。
- **補足**：各提供元サイトの画面や、サーバーから直接返される一部エラー文言は中国語のまま表示される場合があります。

## ダウンロードとインストール

- **GitHub Releases**：[Releases Latest](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)
- **ダイレクトミラー**：[anyrouter-auto-checkin.zip](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)

1. `anyrouter-auto-checkin.zip` をダウンロードして展開します。
2. Chrome で `chrome://extensions`、または Edge で `edge://extensions` を開きます。
3. 右上の「デベロッパー モード」をオンにし、「パッケージ化されていない拡張機能を読み込む」から展開先フォルダを選択します（旧版からの更新時は同じフォルダに上書きし、拡張機能カードの **更新 ↻** を押すとローカル履歴を保持したまま更新できます）。
4. 同じブラウザプロファイルで対象サイトにログインします（最新の紹介特典や登録条件は [ナビサイト](https://panxunying.github.io/ai-coding-welfare/ja/) を参照してください）。
5. 拡張機能アイコンを開き、上部で言語切替や **「一括実行」** を行えます。各サイトカードをクリックすると実行前後の残高・変動・日別履歴の確認や個別自動チェックインのオン／オフができます。

## スケジュールとリセット仕様

- 深夜 `00:00` リセットのサイト（AnyRouter / OmniAi / Xingchi API / AgentRouter / QingXiang AI / KEY RUO / APIFuli / Jarvis）は設定した「実行時刻」（北京時間 UTC+8、既定 `00:10`）に実行されます。スリープやブラウザ終了で時刻を過ぎた場合は、起動時または対象サイト閲覧時に自動で補完実行されます。
- **ChatflowsAI** は毎日北京時間 `12:00` に周期がリセットされます。設定時刻が `12:00` より前（例：`00:10` や `10:01`）の場合、午前中に他サイトを完了し、**`12:01`** に ChatflowsAI の新周期を自動実行します（スリープ時は復帰後に補完実行）。
- ホスト権限は上記 9 ドメインのみに限定されています。セッション Cookie や `Bearer` トークンは各サイトページ内のみで使用され、拡張ストレージや外部へ送信されることはありません。

## 開発と検証

```sh
npm test
npm run check
npm run package
```
