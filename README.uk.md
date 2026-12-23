# AnyRouter та мультисайтовий авточек-ін

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · **Українська** · [Türkçe](README.tr.md) · [ภาษาไทย](README.th.md) · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-%D0%A4%D0%BE%D1%80%D1%83%D0%BC-ff9900?style=flat-square" alt="Форум Tokenhub FREE"></a>
  <a href="https://panxunying.github.io/ai-coding-welfare/uk/"><img src="https://img.shields.io/badge/%D0%9A%D0%B0%D1%82%D0%B0%D0%BB%D0%BE%D0%B3-AI%20Coding%20%D0%9A%D1%80%D0%B5%D0%B4%D0%B8%D1%82%D0%B8-22d3ee?style=flat-square" alt="Каталог безкоштовних кредитів AI Coding"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare/blob/main/README.uk.md"><img src="https://img.shields.io/badge/%D0%9E%D1%81%D0%BD%D0%BE%D0%B2%D0%BD%D0%B8%D0%B9%20%D1%80%D0%B5%D0%BF%D0%BE%D0%B7%D0%B8%D1%82%D0%BE%D1%80%D1%96%D0%B9-ai--coding--welfare-7c5cff?style=flat-square" alt="Репозиторій ai-coding-welfare"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/Bilibili-%D0%94%D0%B5%D0%BC%D0%BE%20%D1%82%D0%B0%20%D0%BE%D0%BD%D0%BE%D0%B2%D0%BB%D0%B5%D0%BD%D0%BD%D1%8F-fb7299?style=flat-square" alt="Канал Bilibili"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="Останній реліз"></a>
</p>

Розширення з відкритим вихідним кодом для Chrome / Edge (Manifest V3) — інструмент автоматичного чек-іну, створений як супутник до [**Каталогу безкоштовних кредитів AI Coding**](https://github.com/panxunying/ai-coding-welfare/blob/main/README.uk.md) ([GitHub Pages](https://panxunying.github.io/ai-coding-welfare/uk/) · [Пряме дзеркало](https://ai.6659993.xyz/uk/)).

Воно використовує ваші активні сесії браузера для автоматичного щоденного чек-іну та перевірки приросту квоти на **9 підтримуваних сайтах** і повністю локалізоване **16 мовами** відповідно до основного каталогу (简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia):

1. **AnyRouter** (`https://anyrouter.top/profile`, скидання о `00:00` за пекінським часом / UTC+8 · [Інструкція з реєстрації та налаштування](https://panxunying.github.io/ai-coding-welfare/uk/sites/anyrouter/))
2. **OmniAi** (`https://sub.omniai.cc/custom/daily-checkin`, скидання о `00:00` UTC+8 · [Інструкція з реєстрації та налаштування](https://panxunying.github.io/ai-coding-welfare/uk/sites/omniai/))
3. **Xingchi API (星驰API)** (`https://xingchiapi.com/dashboard`, скидання о `00:00` UTC+8 · [Інструкція з реєстрації та налаштування](https://panxunying.github.io/ai-coding-welfare/uk/sites/xingchi/))
4. **ChatflowsAI** (`https://ai.chatflowsai.com/custom/daily-checkin`, скидання о **`12:00`** UTC+8 · [Інструкція з реєстрації та налаштування](https://panxunying.github.io/ai-coding-welfare/uk/sites/chatflowsai/))
5. **AgentRouter** (`https://agentrouter.org/console`, скидання о `00:00` UTC+8 · [Інструкція з реєстрації та налаштування](https://panxunying.github.io/ai-coding-welfare/uk/sites/agentrouter/); потребує щоденного виходу й повторного входу для отримання `$25` — ви можете за бажанням зберегти email/пароль локально у вікні розширення, а перед виходом воно перевіряє сьогоднішній журнал активності, щоб уникнути зайвих перевходів)
6. **QingXiang AI (轻享AI)** (`https://gogo.aiqingxiang.xyz/check-in`, скидання о `00:00` UTC+8; чек-ін на Sub2API зі щоденним бонусом за серію)
7. **KEY RUO (Telegram-бот)** (`https://web.telegram.org/k/#@keyruobot`, скидання о `00:00` UTC+8 · [Інструкція з реєстрації та налаштування](https://panxunying.github.io/ai-coding-welfare/uk/sites/keyruo/); використовує вашу авторизовану сесію Telegram Web у Chrome, щоб у фоні відкрити `@keyruobot` і натиснути кнопку щоденного чек-іну за `+100` балів/день та `+300` балів/день після серії у 3 дні)
8. **APIFuli (AI福利站)** (`https://apifuli.com/checkin`, скидання о `00:00` UTC+8; щоденний чек-ін Sub2API з бонусом за серію та автоматичною звіркою балансу)
9. **Jarvis (贾维斯公益站)** (`https://jarvisai.to/custom/perks`, скидання о `00:00` UTC+8 · [Інструкція з реєстрації та налаштування](https://panxunying.github.io/ai-coding-welfare/uk/sites/jarvis/); щоденний чек-ін Sub2API з бонусом за серію `$300–$420`/день та автоматичною звіркою балансу)

> [!TIP]
> **🔗 Корисні посилання**
> - 🌐 **Каталог безкоштовних кредитів AI Coding (GitHub Pages)**: <https://panxunying.github.io/ai-coding-welfare/uk/>
> - 💬 **Форум Tokenhub FREE**: <https://ai.6659993.xyz/> (Відгуки й обговорення)
> - ⚡ **Пряме дзеркало (швидкий доступ у материковому Китаї)**: <https://ai.6659993.xyz/uk/> (автоматично оновлює 15+ провайдерів кожні 6 годин)
> - ⭐ **Репозиторій основного каталогу**: <https://github.com/panxunying/ai-coding-welfare/blob/main/README.uk.md>
> - 📺 **Канал Bilibili та демо-відео (кит.)**: [Канал](https://space.bilibili.com/430355212) · [Огляд каталогу (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **Група спільноти QQ**: `1121553067` ([Приєднатися до групи QQ](https://qm.qq.com/q/wPrVbwIKs2))

## Підтримка 16 мов

Відповідає охопленню локалізації `ai-coding-welfare` (див. [I18N.md](I18N.md) для обґрунтування вибору та правил перевірки):

- **Метадані розширення (`_locales`)**: автоматично підлаштовуються під мову інтерфейсу Chrome / Edge для всіх 16 локалей — `zh_CN`, `zh_TW`, `en`, `es`, `pt_BR`, `de`, `fr`, `ja`, `ko`, `hi`, `ar`, `ru`, `uk`, `tr`, `th` та `id` (для інших мов браузера використовується `en`).
- **Спливаюче вікно та підказка значка**: за замовчуванням використовують мову браузера та містять перемикач мови `🌐` просто в шапці вікна для миттєвої зміни мови без перезавантаження розширення.
- **Примітка**: інтерфейси самих сайтів і необроблені повідомлення про помилки, які їхні сервери повертають напряму, можуть залишатися китайською мовою.

## Завантаження та встановлення

- **GitHub Releases**: [Останній реліз](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)
- **Пряме дзеркало**: [anyrouter-auto-checkin.zip](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)

1. Завантажте `anyrouter-auto-checkin.zip` і розпакуйте архів.
2. Відкрийте `chrome://extensions` у Chrome або `edge://extensions` в Edge.
3. Увімкніть **Режим розробника** у правому верхньому куті й натисніть **Завантажити розпаковане розширення** (під час оновлення наявної інсталяції перезапишіть файли в тій самій теці й натисніть кнопку оновлення **↻** на картці розширення, щоб зберегти локальну історію).
4. Увійдіть на потрібні сайти в тому самому профілі браузера (актуальні реферальні бонуси й правила реєстрації дивіться в [Каталозі безкоштовних кредитів AI Coding](https://panxunying.github.io/ai-coding-welfare/uk/)).
5. Натисніть значок розширення: перемкніть мову або натисніть **Запустити все** вгорі, оберіть картку будь-якого сайту для перегляду балансу до/після та історії квоти за днями або ввімкніть/вимкніть авточек-ін для окремого сайту.

## Розклад і правила скидання

- Сайти з опівнічним скиданням (AnyRouter, OmniAi, Xingchi API, AgentRouter, QingXiang AI, KEY RUO, APIFuli, Jarvis) опрацьовуються в налаштований **Час чек-іну** (пекінський час / UTC+8, за замовчуванням `00:10`). Якщо комп'ютер спав або браузер був закритий, пропущений чек-ін виконається автоматично під час запуску браузера або під час відвідування сайту.
- **ChatflowsAI** скидається щодня о `12:00` за пекінським часом (UTC+8): якщо встановлено час раніше `12:00` (наприклад, `00:10` або `10:01`), розширення виконає чек-ін на решті сайтів уранці, а ChatflowsAI автоматично запустить о **`12:01`** (або після пробудження комп'ютера).
- Дозволи хостів суворо обмежені 9 зазначеними доменами. Файли cookie сесії та токени `Bearer` використовуються виключно в контексті сторінок самих сайтів і ніколи не копіюються до сховища розширення та не передаються третім сторонам.

## Розробка та перевірка

```sh
npm test
npm run check
npm run package
```
