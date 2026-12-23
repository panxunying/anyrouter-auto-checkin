# AnyRouter и мультисайтовый авточек-ин

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · **Русский** · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [ภาษาไทย](README.th.md) · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-%D0%A4%D0%BE%D1%80%D1%83%D0%BC-ff9900?style=flat-square" alt="Форум Tokenhub FREE"></a>
  <a href="https://panxunying.github.io/ai-coding-welfare/ru/"><img src="https://img.shields.io/badge/%D0%9A%D0%B0%D1%82%D0%B0%D0%BB%D0%BE%D0%B3-AI%20Coding%20%D0%9A%D1%80%D0%B5%D0%B4%D0%B8%D1%82%D1%8B-22d3ee?style=flat-square" alt="Каталог бесплатных кредитов AI Coding"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare/blob/main/README.ru.md"><img src="https://img.shields.io/badge/%D0%9E%D1%81%D0%BD%D0%BE%D0%B2%D0%BD%D0%BE%D0%B9%20%D1%80%D0%B5%D0%BF%D0%BE%D0%B7%D0%B8%D1%82%D0%BE%D1%80%D0%B8%D0%B9-ai--coding--welfare-7c5cff?style=flat-square" alt="Репозиторий ai-coding-welfare"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/Bilibili-%D0%94%D0%B5%D0%BC%D0%BE%20%D0%B8%20%D0%BE%D0%B1%D0%BD%D0%BE%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D1%8F-fb7299?style=flat-square" alt="Канал Bilibili"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="Последний релиз"></a>
</p>

Расширение с открытым исходным кодом для Chrome / Edge (Manifest V3) — инструмент автоматического чек-ина, созданный в дополнение к [**Каталогу бесплатных кредитов AI Coding**](https://github.com/panxunying/ai-coding-welfare/blob/main/README.ru.md) ([GitHub Pages](https://panxunying.github.io/ai-coding-welfare/ru/) · [Прямое зеркало](https://ai.6659993.xyz/ru/)).

Оно использует ваши активные браузерные сессии для автоматического ежедневного чек-ина и проверки прироста квоты на **9 поддерживаемых сайтах** и полностью локализовано на **16 языков** в соответствии с основным каталогом (简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia):

1. **AnyRouter** (`https://anyrouter.top/profile`, сброс в `00:00` по пекинскому времени / UTC+8 · [Инструкция по регистрации и настройке](https://panxunying.github.io/ai-coding-welfare/ru/sites/anyrouter/))
2. **OmniAi** (`https://sub.omniai.cc/custom/daily-checkin`, сброс в `00:00` UTC+8 · [Инструкция по регистрации и настройке](https://panxunying.github.io/ai-coding-welfare/ru/sites/omniai/))
3. **Xingchi API (星驰API)** (`https://xingchiapi.com/dashboard`, сброс в `00:00` UTC+8 · [Инструкция по регистрации и настройке](https://panxunying.github.io/ai-coding-welfare/ru/sites/xingchi/))
4. **ChatflowsAI** (`https://ai.chatflowsai.com/custom/daily-checkin`, сброс в **`12:00`** UTC+8 · [Инструкция по регистрации и настройке](https://panxunying.github.io/ai-coding-welfare/ru/sites/chatflowsai/))
5. **AgentRouter** (`https://agentrouter.org/console`, сброс в `00:00` UTC+8 · [Инструкция по регистрации и настройке](https://panxunying.github.io/ai-coding-welfare/ru/sites/agentrouter/); требует ежедневного выхода и повторного входа для получения `$25` — вы можете по желанию сохранить email/пароль локально в окне расширения, а перед выходом оно проверяет журнал активности за сегодня, чтобы избежать лишних перевходов)
6. **QingXiang AI (轻享AI)** (`https://gogo.aiqingxiang.xyz/check-in`, сброс в `00:00` UTC+8; чек-ин на Sub2API с ежедневным бонусом за серию)
7. **KEY RUO (Telegram-бот)** (`https://web.telegram.org/k/#@keyruobot`, сброс в `00:00` UTC+8 · [Инструкция по регистрации и настройке](https://panxunying.github.io/ai-coding-welfare/ru/sites/keyruo/); использует вашу авторизованную сессию Telegram Web в Chrome, чтобы в фоне открыть `@keyruobot` и нажать кнопку ежедневного чек-ина за `+100` баллов/день и `+300` баллов/день при серии от 3 дней)
8. **APIFuli (AI福利站)** (`https://apifuli.com/checkin`, сброс в `00:00` UTC+8; ежедневный чек-ин Sub2API с бонусом за серию и автоматической сверкой баланса)
9. **Jarvis (贾维斯公益站)** (`https://jarvisai.to/custom/perks`, сброс в `00:00` UTC+8 · [Инструкция по регистрации и настройке](https://panxunying.github.io/ai-coding-welfare/ru/sites/jarvis/); ежедневный чек-ин Sub2API с бонусом за серию `$300–$420`/день и автоматической сверкой баланса)

> [!TIP]
> **🔗 Полезные ссылки**
> - 🌐 **Каталог бесплатных кредитов AI Coding (GitHub Pages)**: <https://panxunying.github.io/ai-coding-welfare/ru/>
> - 💬 **Форум Tokenhub FREE**: <https://ai.6659993.xyz/> (Отзывы и обсуждение)
> - ⚡ **Прямое зеркало (быстрый доступ в материковом Китае)**: <https://ai.6659993.xyz/ru/> (автоматически обновляет 15+ провайдеров каждые 6 часов)
> - ⭐ **Репозиторий основного каталога**: <https://github.com/panxunying/ai-coding-welfare/blob/main/README.ru.md>
> - 📺 **Канал Bilibili и демо-видео (кит.)**: [Канал](https://space.bilibili.com/430355212) · [Обзор каталога (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **Группа сообщества QQ**: `1121553067` ([Вступить в группу QQ](https://qm.qq.com/q/wPrVbwIKs2))

## Поддержка 16 языков

Соответствует охвату локализации `ai-coding-welfare` (см. [I18N.md](I18N.md) для обоснования выбора и правил проверки):

- **Метаданные расширения (`_locales`)**: автоматически подстраиваются под язык интерфейса Chrome / Edge для всех 16 локалей — `zh_CN`, `zh_TW`, `en`, `es`, `pt_BR`, `de`, `fr`, `ja`, `ko`, `hi`, `ar`, `ru`, `uk`, `tr`, `th` и `id` (для остальных языков браузера используется `en`).
- **Всплывающее окно и подсказка значка**: по умолчанию используют язык браузера и содержат переключатель языка `🌐` прямо в шапке окна для мгновенной смены языка без перезагрузки расширения.
- **Примечание**: интерфейсы самих сайтов и исходные сообщения об ошибках, возвращаемые их серверами напрямую, могут оставаться на китайском языке.

## Загрузка и установка

- **GitHub Releases**: [Последний релиз](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)
- **Прямое зеркало**: [anyrouter-auto-checkin.zip](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)

1. Скачайте `anyrouter-auto-checkin.zip` и распакуйте архив.
2. Откройте `chrome://extensions` в Chrome или `edge://extensions` в Edge.
3. Включите **Режим разработчика** в правом верхнем углу и нажмите **Загрузить распакованное расширение** (при обновлении существующей установки перезапишите файлы в той же папке и нажмите кнопку обновления **↻** на карточке расширения, чтобы сохранить локальную историю).
4. Войдите на нужные сайты в этом же профиле браузера (актуальные реферальные бонусы и правила регистрации смотрите в [Каталоге бесплатных кредитов AI Coding](https://panxunying.github.io/ai-coding-welfare/ru/)).
5. Нажмите на значок расширения: выберите язык или нажмите **Отметить все** вверху, выберите карточку любого сайта для просмотра баланса до/после и истории квоты по дням либо включите/отключите авточек-ин для отдельного сайта.

## Расписание и правила сброса

- Сайты с полуночным сбросом (AnyRouter, OmniAi, Xingchi API, AgentRouter, QingXiang AI, KEY RUO, APIFuli, Jarvis) обрабатываются в заданное **Время чек-ина** (пекинское время / UTC+8, по умолчанию `00:10`). Если компьютер спал или браузер был закрыт, пропущенный чек-ин выполнится автоматически при запуске браузера или при посещении сайта.
- **ChatflowsAI** сбрасывается ежедневно в `12:00` по пекинскому времени (UTC+8): если настроено время раньше `12:00` (например, `00:10` или `10:01`), расширение выполнит чек-ин на остальных сайтах утром, а ChatflowsAI автоматически запустит в **`12:01`** (или после пробуждения компьютера).
- Разрешения хостов строго ограничены 9 перечисленными доменами. Файлы cookie сессии и токены `Bearer` используются исключительно в контексте страниц самих сайтов и никогда не копируются в хранилище расширения и не передаются третьим лицам.

## Разработка и проверка

```sh
npm test
npm run check
npm run package
```
