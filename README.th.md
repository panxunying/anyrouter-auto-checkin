# AnyRouter และส่วนขยายเช็กอินอัตโนมัติหลายเว็บไซต์

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · **ภาษาไทย** · [Bahasa Indonesia](README.id.md)

<p>
  <a href="https://ai.6659993.xyz/"><img src="https://img.shields.io/badge/Tokenhub%20FREE-%E0%B8%9F%E0%B8%AD%E0%B8%A3%E0%B8%B1%E0%B8%A1-ff9900?style=flat-square" alt="ฟอรัม Tokenhub FREE"></a>
  <a href="https://panxunying.github.io/ai-coding-welfare/th/"><img src="https://img.shields.io/badge/Directory-AI%20Coding%20Free%20Credits-22d3ee?style=flat-square" alt="รวมแหล่งเครดิตฟรีสำหรับ AI Coding"></a>
  <a href="https://github.com/panxunying/ai-coding-welfare/blob/main/README.th.md"><img src="https://img.shields.io/badge/Companion%20Repo-ai--coding--welfare-7c5cff?style=flat-square" alt="คลังข้อมูล ai-coding-welfare"></a>
  <a href="https://space.bilibili.com/430355212"><img src="https://img.shields.io/badge/Bilibili-Demos%20%26%20Updates-fb7299?style=flat-square" alt="ช่อง Bilibili"></a>
  <a href="https://github.com/panxunying/anyrouter-auto-checkin/releases/latest"><img src="https://img.shields.io/badge/Release-v2.7.1-brightgreen?style=flat-square" alt="เวอร์ชันล่าสุด"></a>
</p>

ส่วนขยายเบราว์เซอร์ Chrome / Edge (Manifest V3) แบบโอเพนซอร์สที่สร้างขึ้นเป็นเครื่องมือเช็กอินอัตโนมัติคู่กับ [**รวมแหล่งเครดิตฟรีสำหรับ AI Coding**](https://github.com/panxunying/ai-coding-welfare/blob/main/README.th.md) ([GitHub Pages](https://panxunying.github.io/ai-coding-welfare/th/) · [มิร์เรอร์ตรง](https://ai.6659993.xyz/th/))

ส่วนขยายนี้ใช้เซสชันเบราว์เซอร์ที่คุณเข้าสู่ระบบไว้แล้วเพื่อเช็กอินรายวันอัตโนมัติและตรวจสอบการเพิ่มขึ้นของโควตาบน **9 เว็บไซต์ที่รองรับ** พร้อมรองรับ **16 ภาษา** ครบถ้วนตรงกับสารบัญหลัก (简体中文 / 繁體中文 / English / Español / Português (Brasil) / Deutsch / Français / 日本語 / 한국어 / हिन्दी / العربية / Русский / Українська / Türkçe / ภาษาไทย / Bahasa Indonesia):

1. **AnyRouter** (`https://anyrouter.top/profile`, รีเซ็ตเวลา `00:00` ตามเวลาปักกิ่ง / UTC+8 · [คู่มือสมัครและตั้งค่า](https://panxunying.github.io/ai-coding-welfare/th/sites/anyrouter/))
2. **OmniAi** (`https://sub.omniai.cc/custom/daily-checkin`, รีเซ็ตเวลา `00:00` UTC+8 · [คู่มือสมัครและตั้งค่า](https://panxunying.github.io/ai-coding-welfare/th/sites/omniai/))
3. **Xingchi API (星驰API)** (`https://xingchiapi.com/dashboard`, รีเซ็ตเวลา `00:00` UTC+8 · [คู่มือสมัครและตั้งค่า](https://panxunying.github.io/ai-coding-welfare/th/sites/xingchi/))
4. **ChatflowsAI** (`https://ai.chatflowsai.com/custom/daily-checkin`, รีเซ็ตเวลา **`12:00`** UTC+8 · [คู่มือสมัครและตั้งค่า](https://panxunying.github.io/ai-coding-welfare/th/sites/chatflowsai/))
5. **AgentRouter** (`https://agentrouter.org/console`, รีเซ็ตเวลา `00:00` UTC+8 · [คู่มือสมัครและตั้งค่า](https://panxunying.github.io/ai-coding-welfare/th/sites/agentrouter/); ต้องออกจากระบบและเข้าสู่ระบบใหม่ทุกวันเพื่อรับ `$25` — คุณสามารถเลือกบันทึกอีเมล/รหัสผ่านไว้ในเครื่องภายในป๊อปอัปของส่วนขยายได้ และระบบจะตรวจบันทึกกิจกรรมของวันนี้ก่อนเพื่อหลีกเลี่ยงการออกจากระบบโดยไม่จำเป็น)
6. **QingXiang AI (轻享AI)** (`https://gogo.aiqingxiang.xyz/check-in`, รีเซ็ตเวลา `00:00` UTC+8; เช็กอินแบบ Sub2API พร้อมโบนัสเช็กอินต่อเนื่องรายวัน)
7. **KEY RUO (Telegram Bot)** (`https://web.telegram.org/k/#@keyruobot`, รีเซ็ตเวลา `00:00` UTC+8 · [คู่มือสมัครและตั้งค่า](https://panxunying.github.io/ai-coding-welfare/th/sites/keyruo/); ใช้เซสชัน Telegram Web ที่เข้าสู่ระบบไว้ใน Chrome เพื่อเปิด `@keyruobot` ในพื้นหลังและคลิกปุ่มเช็กอินรายวันรับ `+100` คะแนน/วัน และ `+300` คะแนน/วันเมื่อเช็กอินต่อเนื่องครบ 3 วัน)
8. **APIFuli (AI福利站)** (`https://apifuli.com/checkin`, รีเซ็ตเวลา `00:00` UTC+8; เช็กอินต่อเนื่องรายวันแบบ Sub2API พร้อมตรวจสอบยอดคงเหลืออัตโนมัติ)
9. **Jarvis (贾维斯公益站)** (`https://jarvisai.to/custom/perks`, รีเซ็ตเวลา `00:00` UTC+8 · [คู่มือสมัครและตั้งค่า](https://panxunying.github.io/ai-coding-welfare/th/sites/jarvis/); เช็กอินต่อเนื่องรายวันแบบ Sub2API รับ `$300–$420`/วัน พร้อมตรวจสอบยอดคงเหลืออัตโนมัติ)

> [!TIP]
> **🔗 ลิงก์ที่เกี่ยวข้อง**
> - 🌐 **รวมแหล่งเครดิตฟรีสำหรับ AI Coding (GitHub Pages)**: <https://panxunying.github.io/ai-coding-welfare/th/>
> - 💬 **ฟอรัม Tokenhub FREE**: <https://ai.6659993.xyz/> (รีวิวและพูดคุย)
> - ⚡ **มิร์เรอร์ตรง (เข้าถึงรวดเร็วในจีนแผ่นดินใหญ่)**: <https://ai.6659993.xyz/th/> (อัปเดตผู้ให้บริการกว่า 15 รายอัตโนมัติทุก 6 ชั่วโมง)
> - ⭐ **คลังข้อมูลสารบัญหลัก**: <https://github.com/panxunying/ai-coding-welfare/blob/main/README.th.md>
> - 📺 **ช่อง Bilibili และวิดีโอสาธิต (ภาษาจีน)**: [ช่อง](https://space.bilibili.com/430355212) · [แนะนำสารบัญ (`BV152kZzLEPM`)](https://www.bilibili.com/video/BV152kZzLEPM/)
> - 💬 **กลุ่มชุมชน QQ**: `1121553067` ([เข้าร่วมกลุ่ม QQ](https://qm.qq.com/q/wPrVbwIKs2))

## การรองรับหลายภาษา

ครอบคลุมชุดภาษาเดียวกับ `ai-coding-welfare` ทั้ง 16 ภาษา (ดูเหตุผลและกฎการตรวจสอบได้ที่ [I18N.md](I18N.md)):

- **ข้อมูลเมตาของส่วนขยาย (`_locales`)**: ปรับตามภาษาอินเทอร์เฟซของ Chrome / Edge อัตโนมัติครอบคลุม `zh_CN`, `zh_TW`, `en`, `es`, `pt_BR`, `de`, `fr`, `ja`, `ko`, `hi`, `ar`, `ru`, `uk`, `tr`, `th` และ `id` (ภาษาเบราว์เซอร์อื่นๆ จะใช้ค่าเริ่มต้นเป็น `en`)
- **UI ป๊อปอัปและคำแนะนำบนแถบเครื่องมือ**: ใช้ภาษาเบราว์เซอร์เป็นค่าเริ่มต้น และมีตัวสลับภาษา `🌐` แบบทันทีที่ส่วนหัวของป๊อปอัปเพื่อให้เปลี่ยนภาษาได้โดยไม่ต้องโหลดส่วนขยายใหม่
- **หมายเหตุ**: หน้าเว็บต้นทางและข้อความแสดงข้อผิดพลาดดิบที่ส่งตรงจากเซิร์ฟเวอร์ต้นทางบางส่วนอาจยังคงเป็นภาษาจีน

## ดาวน์โหลดและติดตั้ง

- **GitHub Releases**: [เวอร์ชันล่าสุด](https://github.com/panxunying/anyrouter-auto-checkin/releases/latest)
- **ดาวน์โหลดจากมิร์เรอร์ตรง**: [anyrouter-auto-checkin.zip](https://ai.6659993.xyz/assets/anyrouter-auto-checkin.zip)

1. ดาวน์โหลด `anyrouter-auto-checkin.zip` แล้วแตกไฟล์
2. เปิด `chrome://extensions` ใน Chrome หรือ `edge://extensions` ใน Edge
3. เปิด **โหมดนักพัฒนาซอฟต์แวร์ (Developer mode)** ที่มุมขวาบน แล้วคลิก **โหลดส่วนขยายที่แตกไฟล์แล้ว (Load unpacked)** (หากอัปเกรดจากเวอร์ชันเดิม ให้วางไฟล์ทับในโฟลเดอร์เดิมแล้วคลิกปุ่ม **โหลดใหม่ ↻** บนการ์ดส่วนขยายเพื่อรักษาประวัติในเครื่องไว้)
4. เข้าสู่ระบบเว็บไซต์ที่คุณต้องการเช็กอินภายในโปรไฟล์เบราว์เซอร์เดียวกัน (ดูโบนัสแนะนำและเงื่อนไขการสมัครล่าสุดที่ [รวมแหล่งเครดิตฟรีสำหรับ AI Coding](https://panxunying.github.io/ai-coding-welfare/th/))
5. คลิกไอคอนส่วนขยาย: เปลี่ยนภาษาหรือกด **เช็กอินทั้งหมด** ด้านบน แตะการ์ดเว็บไซต์ใดก็ได้เพื่อดูยอดก่อน/หลังและประวัติโควตารายวัน หรือเปิด/ปิดเช็กอินอัตโนมัติรายเว็บไซต์

## ตารางเวลาและกฎการรีเซ็ต

- เว็บไซต์ที่รีเซ็ตเที่ยงคืน (AnyRouter, OmniAi, Xingchi API, AgentRouter, QingXiang AI, KEY RUO, APIFuli, Jarvis) จะทำงานตาม **เวลาเช็กอิน** ที่ตั้งไว้ (เวลาปักกิ่ง / UTC+8, ค่าเริ่มต้น `00:10`) หากคอมพิวเตอร์พักเครื่องหรือปิดเบราว์เซอร์ไว้ ระบบจะเช็กอินเก็บตกให้อัตโนมัติเมื่อเปิดเบราว์เซอร์หรือเมื่อเข้าชมเว็บไซต์
- **ChatflowsAI** รีเซ็ตทุกวันเวลา `12:00` ตามเวลาปักกิ่ง (UTC+8): หากเวลาที่ตั้งไว้ก่อน `12:00` (เช่น `00:10` หรือ `10:01`) ส่วนขยายจะเช็กอินเว็บไซต์อื่นให้เสร็จในตอนเช้า และรัน ChatflowsAI อัตโนมัติเวลา **`12:01`** (และเก็บตกให้เมื่อเปิดเครื่องหากพักเครื่องอยู่)
- สิทธิ์การเข้าถึงโฮสต์จำกัดเฉพาะ 9 โดเมนข้างต้นอย่างเคร่งครัด คุกกี้เซสชันและโทเคน `Bearer` ใช้เฉพาะภายในบริบทหน้าเว็บของแต่ละไซต์เท่านั้น และจะไม่ถูกคัดลอกไปยังพื้นที่เก็บข้อมูลส่วนขยายหรือส่งไปยังบุคคลที่สาม

## การพัฒนาและการตรวจสอบ

```sh
npm test
npm run check
npm run package
```
