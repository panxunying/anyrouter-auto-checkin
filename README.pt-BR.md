# AnyRouter e Check-in Automático Multissites

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · **Português (Brasil)** · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [ภาษาไทย](README.th.md) · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-F%C3%B3rum-ff9900?style=flat-square" alt="Fórum Tokenhub FREE"></a>
  <a href="https://panxunying.github.io/ai-coding-welfare/pt-BR/"><img src="https://img.shields.io/badge/Diret%C3%B3rio-AI%20Coding%20Cr%C3%A9ditos%20Gr%C3%A1tis-22d3ee?style=flat-square" alt="Diretório de créditos gratuitos para AI Coding"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare/blob/main/README.pt-BR.md"><img src="https://img.shields.io/badge/Reposit%C3%B3rio%20Principal-ai--coding--welfare-7c5cff?style=flat-square" alt="Repositório ai-coding-welfare"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/Bilibili-Demos%20e%20Atualiza%C3%A7%C3%B5es-fb7299?style=flat-square" alt="Canal Bilibili"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="Última versão"></a>
</p>

Extensão de código aberto para Chrome / Edge (Manifest V3), desenvolvida como ferramenta complementar de check-in automático para o [**Diretório de créditos gratuitos para AI Coding**](https://github.com/panxunying/ai-coding-welfare/blob/main/README.pt-BR.md) ([GitHub Pages](https://panxunying.github.io/ai-coding-welfare/pt-BR/) · [Mirror direto](https://ai.6659993.xyz/pt-BR/)).

Reutiliza suas sessões já conectadas no navegador para fazer o check-in diário automático e conferir o crédito recebido em **9 sites suportados**, com suporte completo a **16 idiomas** alinhado ao site principal (简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia):

1. **AnyRouter** (`https://anyrouter.top/profile`, reinicia às `00:00` horário de Pequim / UTC+8 · [Guia de cadastro e configuração](https://panxunying.github.io/ai-coding-welfare/pt-BR/sites/anyrouter/))
2. **OmniAi** (`https://sub.omniai.cc/custom/daily-checkin`, reinicia às `00:00` UTC+8 · [Guia de cadastro e configuração](https://panxunying.github.io/ai-coding-welfare/pt-BR/sites/omniai/))
3. **Xingchi API (星驰API)** (`https://xingchiapi.com/dashboard`, reinicia às `00:00` UTC+8 · [Guia de cadastro e configuração](https://panxunying.github.io/ai-coding-welfare/pt-BR/sites/xingchi/))
4. **ChatflowsAI** (`https://ai.chatflowsai.com/custom/daily-checkin`, reinicia às **`12:00`** UTC+8 · [Guia de cadastro e configuração](https://panxunying.github.io/ai-coding-welfare/pt-BR/sites/chatflowsai/))
5. **AgentRouter** (`https://agentrouter.org/console`, reinicia às `00:00` UTC+8 · [Guia de cadastro e configuração](https://panxunying.github.io/ai-coding-welfare/pt-BR/sites/agentrouter/); este site exige sair e entrar novamente todo dia para liberar `$25` — você pode salvar e-mail/senha localmente no pop-up da extensão, e ela verifica o log do dia antes de sair para evitar logouts desnecessários)
6. **QingXiang AI (轻享AI)** (`https://gogo.aiqingxiang.xyz/check-in`, reinicia às `00:00` UTC+8; check-in Sub2API com bônus progressivo de sequência)
7. **KEY RUO (Bot do Telegram)** (`https://web.telegram.org/k/#@keyruobot`, reinicia às `00:00` UTC+8 · [Guia de cadastro e configuração](https://panxunying.github.io/ai-coding-welfare/pt-BR/sites/keyruo/); usa sua sessão logada do Telegram Web em segundo plano para abrir `@keyruobot` e clicar em Check-in diário)
8. **APIFuli (AI福利站)** (`https://apifuli.com/checkin`, reinicia às `00:00` UTC+8; check-in Sub2API com bônus de sequência diária e conferência de saldo)
9. **Jarvis (贾维斯公益站)** (`https://jarvisai.to/custom/perks`, reinicia às `00:00` UTC+8 · [Guia de cadastro e configuração](https://panxunying.github.io/ai-coding-welfare/pt-BR/sites/jarvis/); check-in Sub2API com bônus progressivo de `$300–$420`/dia e conferência de saldo)

> [!TIP]
> **🔗 Links relacionados**
> - 🌐 **Diretório de créditos gratuitos para AI Coding (GitHub Pages)**: <https://panxunying.github.io/ai-coding-welfare/pt-BR/>
> - 💬 **Fórum Tokenhub FREE**: <https://ai.6659993.xyz/> (Avaliações e discussão)
> - ⚡ **Mirror direto**: <https://ai.6659993.xyz/pt-BR/> (atualiza automaticamente 15+ serviços a cada 6 horas)
> - ⭐ **Repositório principal**: <https://github.com/panxunying/ai-coding-welfare/blob/main/README.pt-BR.md>
> - 📺 **Canal Bilibili e vídeo demonstrativo (em chinês)**: [Canal](https://space.bilibili.com/430355212) · [Visão geral (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **Grupo QQ da comunidade**: `1121553067` ([Entrar no grupo QQ](https://qm.qq.com/q/wPrVbwIKs2))

## Suporte multilíngue

Alinhado ao escopo de idiomas do `ai-coding-welfare` (veja detalhes e regras de validação em [I18N.md](I18N.md)):

- **Nome e descrição da extensão (`_locales`)**: seguem automaticamente o idioma do Chrome / Edge em `zh_CN`, `zh_TW`, `en`, `es`, `pt_BR`, `de`, `fr`, `ja`, `ko`, `hi`, `ar`, `ru`, `uk`, `tr`, `th` e `id` (outros idiomas usam `en` como padrão).
- **Interface do pop-up e dica da barra**: seguem o idioma do navegador por padrão e contam com o seletor `🌐` no topo do pop-up para trocar de idioma instantaneamente, sem recarregar a extensão.
- **Observação**: interfaces dos provedores de origem e algumas mensagens de erro retornadas diretamente pelos servidores podem continuar em chinês.

## Download e instalação

- **GitHub Releases**: [Releases Latest](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)
- **Download via mirror direto**: [anyrouter-auto-checkin.zip](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)

1. Baixe `anyrouter-auto-checkin.zip` e extraia o arquivo.
2. Abra `chrome://extensions` no Chrome ou `edge://extensions` no Edge.
3. Ative o **Modo do desenvolvedor** no canto superior direito e clique em **Carregar sem compactação** (ao atualizar uma instalação anterior, substitua os arquivos na mesma pasta e clique no botão **Recarregar ↻** no cartão da extensão para manter seu histórico local).
4. Faça login nos sites desejados no mesmo perfil do navegador (consulte o [diretório principal](https://panxunying.github.io/ai-coding-welfare/pt-BR/) para bônus de convite e regras de cadastro).
5. Clique no ícone da extensão: alterne o idioma ou clique em **Check-in geral** no topo, selecione qualquer cartão para ver saldos antes/depois e histórico diário, ou ative/desative o check-in automático por site.

## Agenda e regras de reinício

- Os sites com reinício à meia-noite (AnyRouter, OmniAi, Xingchi API, AgentRouter, QingXiang AI, KEY RUO, APIFuli e Jarvis) executam no **Horário do check-in** configurado (horário de Pequim / UTC+8, padrão `00:10`). Se o computador estiver suspenso ou o navegador fechado, a recuperação acontece automaticamente ao abrir o navegador ou visitar o site.
- O **ChatflowsAI** reinicia diariamente às `12:00` no horário de Pequim (UTC+8): se o horário configurado for anterior às `12:00` (ex.: `00:10` ou `10:01`), a extensão conclui os demais sites de manhã e executa o novo ciclo do ChatflowsAI às **`12:01`** (recuperando após despertar, se necessário).
- As permissões de host são estritamente limitadas aos 9 domínios acima. Cookies de sessão e tokens `Bearer` permanecem apenas no contexto da página de cada site e nunca são enviados ao armazenamento da extensão ou a terceiros.

## Desenvolvimento e verificação

```sh
npm test
npm run check
npm run package
```
