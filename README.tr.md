# AnyRouter ve Çoklu Site Otomatik Check-in

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · **Türkçe** · [ภาษาไทย](README.th.md) · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-Forum-ff9900?style=flat-square" alt="Tokenhub FREE Forumu"></a>
  <a href="https://panxunying.github.io/ai-coding-welfare/tr/"><img src="https://img.shields.io/badge/Directory-AI%20Coding%20Free%20Credits-22d3ee?style=flat-square" alt="AI Coding Ücretsiz Kredi Dizini"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare/blob/main/README.tr.md"><img src="https://img.shields.io/badge/Companion%20Repo-ai--coding--welfare-7c5cff?style=flat-square" alt="ai-coding-welfare deposu"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/Bilibili-Demos%20%26%20Updates-fb7299?style=flat-square" alt="Bilibili Kanalı"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="Son Sürüm"></a>
</p>

[**AI Coding Ücretsiz Kredi Dizini**](https://github.com/panxunying/ai-coding-welfare/blob/main/README.tr.md) ([GitHub Pages](https://panxunying.github.io/ai-coding-welfare/tr/) · [Doğrudan Yansı](https://ai.6659993.xyz/tr/)) için açık kaynaklı tamamlayıcı otomatik check-in aracı olarak geliştirilmiş bir Chrome / Edge tarayıcı eklentisidir (Manifest V3).

Oturum açılmış tarayıcı oturumlarınızı yeniden kullanarak **desteklenen 9 sitede** günlük check-in işlemlerini otomatik olarak gerçekleştirir ve kota artışlarını doğrular; ana dizinle uyumlu tam **16 dil yerelleştirmesi** sunar (简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia):

1. **AnyRouter** (`https://anyrouter.top/profile`, Pekin Saati / UTC+8 `00:00`'da sıfırlanır · [Kayıt ve kurulum rehberi](https://panxunying.github.io/ai-coding-welfare/tr/sites/anyrouter/))
2. **OmniAi** (`https://sub.omniai.cc/custom/daily-checkin`, UTC+8 `00:00`'da sıfırlanır · [Kayıt ve kurulum rehberi](https://panxunying.github.io/ai-coding-welfare/tr/sites/omniai/))
3. **Xingchi API (星驰API)** (`https://xingchiapi.com/dashboard`, UTC+8 `00:00`'da sıfırlanır · [Kayıt ve kurulum rehberi](https://panxunying.github.io/ai-coding-welfare/tr/sites/xingchi/))
4. **ChatflowsAI** (`https://ai.chatflowsai.com/custom/daily-checkin`, UTC+8 **`12:00`**'de sıfırlanır · [Kayıt ve kurulum rehberi](https://panxunying.github.io/ai-coding-welfare/tr/sites/chatflowsai/))
5. **AgentRouter** (`https://agentrouter.org/console`, UTC+8 `00:00`'da sıfırlanır · [Kayıt ve kurulum rehberi](https://panxunying.github.io/ai-coding-welfare/tr/sites/agentrouter/); `$25` kazanmak için günlük çıkış yapıp yeniden oturum açmayı gerektirir — isterseniz e-posta/parolanızı eklenti penceresinde yerel olarak kaydedebilirsiniz; gereksiz çıkışları önlemek için önce bugünkü etkinlik günlüğünü kontrol eder)
6. **QingXiang AI (轻享AI)** (`https://gogo.aiqingxiang.xyz/check-in`, UTC+8 `00:00`'da sıfırlanır; günlük seri bonuslu Sub2API check-in)
7. **KEY RUO (Telegram Botu)** (`https://web.telegram.org/k/#@keyruobot`, UTC+8 `00:00`'da sıfırlanır · [Kayıt ve kurulum rehberi](https://panxunying.github.io/ai-coding-welfare/tr/sites/keyruo/); Chrome'daki oturum açılmış Telegram Web oturumunuzu yeniden kullanarak arka planda `@keyruobot` sohbetini açar ve günde `+100` puan, 3 günlük seriden sonra günde `+300` puan için Günlük Check-in'e tıklar)
8. **APIFuli (AI福利站)** (`https://apifuli.com/checkin`, UTC+8 `00:00`'da sıfırlanır; otomatik bakiye doğrulamalı Sub2API günlük seri check-in)
9. **Jarvis (贾维斯公益站)** (`https://jarvisai.to/custom/perks`, UTC+8 `00:00`'da sıfırlanır · [Kayıt ve kurulum rehberi](https://panxunying.github.io/ai-coding-welfare/tr/sites/jarvis/); otomatik bakiye doğrulamasıyla günde `$300–$420` kazandıran Sub2API günlük seri check-in)

> [!TIP]
> **🔗 İlgili Bağlantılar**
> - 🌐 **AI Coding Ücretsiz Kredi Dizini (GitHub Pages)**: <https://panxunying.github.io/ai-coding-welfare/tr/>
> - 💬 **Tokenhub FREE Forumu**: <https://ai.6659993.xyz/> (Yorumlar ve tartışma)
> - ⚡ **Doğrudan Yansı (Çin anakarasından hızlı erişim)**: <https://ai.6659993.xyz/tr/> (15+ sağlayıcıyı her 6 saatte bir otomatik yeniler)
> - ⭐ **Ana Dizin Deposu**: <https://github.com/panxunying/ai-coding-welfare/blob/main/README.tr.md>
> - 📺 **Bilibili Kanalı ve Tanıtım Videosu (Çince)**: [Kanal](https://space.bilibili.com/430355212) · [Dizin Tanıtımı (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **QQ Topluluk Grubu**: `1121553067` ([QQ Grubuna Katıl](https://qm.qq.com/q/wPrVbwIKs2))

## Çoklu Dil Desteği

`ai-coding-welfare` projesinin 16 dilli yerelleştirme kapsamıyla uyumludur (gerekçe ve doğrulama kuralları için [I18N.md](I18N.md) dosyasına bakın):

- **Eklenti meta verileri (`_locales`)**: `zh_CN`, `zh_TW`, `en`, `es`, `pt_BR`, `de`, `fr`, `ja`, `ko`, `hi`, `ar`, `ru`, `uk`, `tr`, `th` ve `id` dillerinde Chrome / Edge arayüz dilinizi otomatik izler (diğer tarayıcı dilleri varsayılan olarak `en` kullanır).
- **Açılır pencere arayüzü ve araç çubuğu ipucu**: Varsayılan olarak tarayıcı arayüz dilinizi kullanır ve eklentiyi yeniden yüklemeden anında dil değiştirmeniz için açılır pencere başlığında canlı bir `🌐` dil seçici içerir.
- **Not**: Kaynak web sitesi arayüzleri ve doğrudan kaynak sunuculardan dönen ham hata iletileri Çince kalabilir.

## İndirme ve Kurulum

- **GitHub Releases**: [Son Sürüm](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)
- **Doğrudan Yansıdan İndir**: [anyrouter-auto-checkin.zip](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)

1. `anyrouter-auto-checkin.zip` dosyasını indirin ve çıkarın.
2. Chrome'da `chrome://extensions`, Edge'de `edge://extensions` adresini açın.
3. Sağ üstten **Geliştirici modu (Developer mode)** seçeneğini açın ve **Paketlenmemiş öğe yükle (Load unpacked)** düğmesine tıklayın (mevcut kurulumu yükseltiyorsanız aynı klasördeki dosyaların üzerine yazın ve yerel geçmişinizi korumak için eklenti kartındaki **Yeniden Yükle ↻** düğmesine tıklayın).
4. Aynı tarayıcı profilinde check-in yapmak istediğiniz sitelerde oturum açın (güncel davet bonusları ve kayıt kuralları için [AI Coding Ücretsiz Kredi Dizini](https://panxunying.github.io/ai-coding-welfare/tr/) sayfasına bakın).
5. Eklenti simgesine tıklayın: üstten dili değiştirin veya **Tümünü Yap**'a tıklayın, önce/sonra bakiyelerini ve günlük kota geçmişini incelemek için herhangi bir site kartını seçin ya da site başına otomatik check-in'i açıp kapatın.

## Zamanlama ve Sıfırlama Kuralları

- Gece yarısı sıfırlanan siteler (AnyRouter, OmniAi, Xingchi API, AgentRouter, QingXiang AI, KEY RUO, APIFuli, Jarvis) yapılandırılan **Check-in saati**nde çalışır (Pekin Saati / UTC+8, varsayılan `00:10`). Bilgisayarınız uyku modundaysa veya tarayıcı kapalıysa, check-in işlemleri tarayıcı açılışında veya siteyi ziyaret ettiğinizde otomatik olarak telafi edilir.
- **ChatflowsAI** her gün Pekin Saati (UTC+8) `12:00`'de sıfırlanır: ayarladığınız saat `12:00`'den önceyse (ör. `00:10` veya `10:01`), eklenti diğer siteleri sabah tamamlar ve ChatflowsAI'yi **`12:01`**'de otomatik olarak çalıştırır (uyku sonrası açılışta telafi eder).
- Site erişim izinleri yalnızca yukarıda listelenen 9 alan adıyla sıkı biçimde sınırlıdır. Oturum çerezleri ve `Bearer` token'ları yalnızca ilgili sitenin sayfa bağlamı içinde kullanılır; hiçbir zaman eklenti depolama alanına kopyalanmaz veya üçüncü taraflara gönderilmez.

## Geliştirme ve Doğrulama

```sh
npm test
npm run check
npm run package
```
