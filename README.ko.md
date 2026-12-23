# AnyRouter & 멀티 사이트 자동 출석

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · **한국어** · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [ภาษาไทย](README.th.md) · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-%ED%8F%AC%EB%9F%BC-ff9900?style=flat-square" alt="Tokenhub FREE 포럼"></a>
  <a href="https://panxunying.github.io/ai-coding-welfare/ko/"><img src="https://img.shields.io/badge/Directory-AI%20Coding%20Free%20Credits-22d3ee?style=flat-square" alt="AI Coding 무료 크레딧 디렉터리"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare/blob/main/README.ko.md"><img src="https://img.shields.io/badge/Companion%20Repo-ai--coding--welfare-7c5cff?style=flat-square" alt="ai-coding-welfare 저장소"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/Bilibili-Demos%20%26%20Updates-fb7299?style=flat-square" alt="Bilibili 채널"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="최신 릴리스"></a>
</p>

[**AI Coding 무료 크레딧 디렉터리**](https://github.com/panxunying/ai-coding-welfare/blob/main/README.ko.md)([GitHub Pages](https://panxunying.github.io/ai-coding-welfare/ko/) · [직접 미러](https://ai.6659993.xyz/ko/))와 함께 사용하는 오픈소스 자동 출석 도구로 제작된 Chrome / Edge 브라우저 확장 프로그램(Manifest V3)입니다.

로그인된 브라우저 세션을 재사용하여 아래 **9개 지원 사이트**에서 매일 자동 출석과 크레딧 반영 확인을 수행하며, 메인 디렉터리와 동일한 **16개 언어 현지화**를 완벽하게 지원합니다(简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia):

1. **AnyRouter** (`https://anyrouter.top/profile`, 베이징 시간 UTC+8 `00:00` 초기화 · [가입 및 설정 가이드](https://panxunying.github.io/ai-coding-welfare/ko/sites/anyrouter/))
2. **OmniAi** (`https://sub.omniai.cc/custom/daily-checkin`, UTC+8 `00:00` 초기화 · [가입 및 설정 가이드](https://panxunying.github.io/ai-coding-welfare/ko/sites/omniai/))
3. **Xingchi API (星驰API)** (`https://xingchiapi.com/dashboard`, UTC+8 `00:00` 초기화 · [가입 및 설정 가이드](https://panxunying.github.io/ai-coding-welfare/ko/sites/xingchi/))
4. **ChatflowsAI** (`https://ai.chatflowsai.com/custom/daily-checkin`, UTC+8 **`12:00`** 초기화 · [가입 및 설정 가이드](https://panxunying.github.io/ai-coding-welfare/ko/sites/chatflowsai/))
5. **AgentRouter** (`https://agentrouter.org/console`, UTC+8 `00:00` 초기화 · [가입 및 설정 가이드](https://panxunying.github.io/ai-coding-welfare/ko/sites/agentrouter/); 매일 `$25`를 수령하려면 로그아웃 후 재로그인이 필요하며, 확장 프로그램 팝업 로컬 저장소에 이메일/비밀번호를 선택적으로 저장할 수 있고 불필요한 로그아웃을 막기 위해 당일 활동 로그를 먼저 확인합니다)
6. **QingXiang AI (轻享AI)** (`https://gogo.aiqingxiang.xyz/check-in`, UTC+8 `00:00` 초기화; 연속 출석 보너스가 있는 Sub2API 자동 출석 지원)
7. **KEY RUO (Telegram 봇)** (`https://web.telegram.org/k/#@keyruobot`, UTC+8 `00:00` 초기화 · [가입 및 설정 가이드](https://panxunying.github.io/ai-coding-welfare/ko/sites/keyruo/); Chrome에 로그인된 Telegram Web 세션을 활용해 백그라운드에서 `@keyruobot`을 열고 일일 출석을 클릭하여 일 `+100`포인트, 3일 연속 달성 후에는 일 `+300`포인트를 받습니다)
8. **APIFuli (AI福利站)** (`https://apifuli.com/checkin`, UTC+8 `00:00` 초기화; Sub2API 일일 연속 출석 및 잔액 자동 검증 지원)
9. **Jarvis (贾维斯公益站)** (`https://jarvisai.to/custom/perks`, UTC+8 `00:00` 초기화 · [가입 및 설정 가이드](https://panxunying.github.io/ai-coding-welfare/ko/sites/jarvis/); Sub2API 일일 연속 출석으로 하루 `$300–$420` 수령 및 잔액 자동 검증 지원)

> [!TIP]
> **🔗 관련 링크**
> - 🌐 **AI Coding 무료 크레딧 디렉터리 (GitHub Pages)**: <https://panxunying.github.io/ai-coding-welfare/ko/>
> - 💬 **Tokenhub FREE 포럼**: <https://ai.6659993.xyz/> (리뷰 및 토론)
> - ⚡ **직접 미러 (중국 본토 고속 접속)**: <https://ai.6659993.xyz/ko/> (6시간마다 15개 이상 제공업체 자동 갱신)
> - ⭐ **메인 디렉터리 저장소**: <https://github.com/panxunying/ai-coding-welfare/blob/main/README.ko.md>
> - 📺 **Bilibili 채널 및 데모 영상 (중국어)**: [채널](https://space.bilibili.com/430355212) · [디렉터리 개요 (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **QQ 커뮤니티 그룹**: `1121553067` ([QQ 그룹 참여](https://qm.qq.com/q/wPrVbwIKs2))

## 다국어 지원

`ai-coding-welfare`와 동일한 16개 언어 범위를 지원합니다(선정 기준 및 검증 규칙은 [I18N.md](I18N.md) 참고):

- **확장 프로그램 메타데이터 (`_locales`)**: Chrome / Edge UI 언어에 따라 `zh_CN`, `zh_TW`, `en`, `es`, `pt_BR`, `de`, `fr`, `ja`, `ko`, `hi`, `ar`, `ru`, `uk`, `tr`, `th`, `id`를 자동 적용합니다(그 외 브라우저 언어는 기본 `en`).
- **팝업 UI 및 툴바 툴팁**: 기본적으로 브라우저 UI 언어를 따르며, 팝업 상단의 `🌐` 언어 전환 메뉴를 통해 확장 프로그램을 다시 불러오지 않고 즉시 언어를 바꿀 수 있습니다.
- **참고**: 각 대상 웹사이트 화면과 서버에서 직접 반환되는 일부 원본 오류 메시지는 중국어로 표시될 수 있습니다.

## 다운로드 및 설치

- **GitHub Releases**: [Releases Latest](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)
- **직접 미러 다운로드**: [anyrouter-auto-checkin.zip](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)

1. `anyrouter-auto-checkin.zip`을 다운로드하고 압축을 풉니다.
2. Chrome에서 `chrome://extensions`, 또는 Edge에서 `edge://extensions`를 엽니다.
3. 오른쪽 상단의 **개발자 모드**를 켜고 **압축해제된 확장 프로그램을 로드합니다**를 클릭합니다(기존 설치를 업그레이드할 때는 같은 폴더에 덮어쓴 뒤 확장 프로그램 카드의 **새로고침 ↻** 버튼을 누르면 로컬 기록이 유지됩니다).
4. 동일한 브라우저 프로필에서 출석하려는 사이트들에 로그인합니다(최신 추천 보너스와 가입 조건은 [AI Coding 무료 크레딧 디렉터리](https://panxunying.github.io/ai-coding-welfare/ko/)를 참고하세요).
5. 확장 프로그램 아이콘을 클릭해 상단에서 언어를 바꾸거나 **전체 출석**을 실행하고, 각 사이트 카드를 눌러 출석 전후 잔액·일일 크레딧 기록을 확인하거나 사이트별 자동 출석을 켜고 끌 수 있습니다.

## 일정 및 초기화 규칙

- 자정 `00:00` 초기화 사이트(AnyRouter, OmniAi, Xingchi API, AgentRouter, QingXiang AI, KEY RUO, APIFuli, Jarvis)는 설정된 **출석 시각**(베이징 시간 UTC+8, 기본 `00:10`)에 실행됩니다. 컴퓨터 절전이나 브라우저 종료로 놓친 경우 브라우저 시작 시 또는 사이트 방문 시 자동으로 보완 출석합니다.
- **ChatflowsAI**는 매일 베이징 시간 `12:00`(UTC+8)에 초기화됩니다. 설정 시각이 `12:00` 이전(예: `00:10` 또는 `10:01`)이면 오전에 나머지 사이트를 먼저 완료하고 **`12:01`**에 ChatflowsAI를 자동 실행합니다(절전 상태였다면 절전 해제 후 자동 보완).
- 호스트 권한은 위 9개 도메인으로 엄격히 제한됩니다. 세션 쿠키와 `Bearer` 토큰은 각 사이트 페이지 컨텍스트 내에서만 사용되며 확장 프로그램 저장소에 복사되거나 외부 제3자에게 전송되는 일은 절대 없습니다.

## 개발 및 검증

```sh
npm test
npm run check
npm run package
```
