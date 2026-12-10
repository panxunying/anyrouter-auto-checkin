# AnyRouter & 多站自动签到

Chrome / Edge 扩展（Manifest V3）。在浏览器内沿用已登录会话，每日自动完成以下 **5 个站点** 的签到与额度到账核对：

1. **AnyRouter**（`https://anyrouter.top/profile`，北京时间 `00:00` 重置）
2. **OmniAi**（`https://sub.omniai.cc/custom/daily-checkin`，北京时间 `00:00` 重置）
3. **星驰API公益站**（`https://xingchiapi.com/dashboard`，北京时间 `00:00` 重置）
4. **ChatflowsAI**（`https://ai.chatflowsai.com/custom/daily-checkin`，北京时间 **`12:00`** 重置）
5. **AgentRouter**（`https://agentrouter.org/console`，北京时间 `00:00` 重置；该站需退出重登才发放 `$25`，可在本机扩展弹窗中单独保存邮箱/密码，执行前先核对当日签到日志避免无谓登出）

## 安装与升级

1. 如果下载的是 `anyrouter-auto-checkin.zip`，先解压。
2. Chrome 打开 `chrome://extensions`；Edge 打开 `edge://extensions`。
3. 开启页面右上角的「开发者模式」，点击「加载已解压的扩展程序」（若已安装旧版，直接点击扩展卡片右下角的 **刷新按钮 ↻** 即可保留原有历史记录升级）。
4. 在同一浏览器配置中分别登录上述需要签到的网站。
5. 点击扩展图标：顶部可一键 **「全部签到」**，也可点击任意站点卡片查看该站点的签到前后余额、差额与历史日记录，或单独开关某个站点的自动签到。

## 定时与重置规则

- `00:00` 重置站点（AnyRouter、OmniAi、星驰API、AgentRouter）按弹窗设定的「签到时间」（默认 `00:10`）执行；跨过时间后启动浏览器或进入网页会自动补签。
- **ChatflowsAI** 每天北京时间 `12:00` 重置周期：若你设定的签到时间早于 `12:00`（如 `00:10` 或 `10:01`），扩展会在上午先签完其余站点，并在 **`12:01`** 自动执行 ChatflowsAI 新一轮签到（若电脑在 `12:01` 休眠，唤醒后自动补签）。
- 仅申请上述 5 个域名的精确网站权限；会话 Cookie 与 `Bearer` 令牌仅在对应站点页面内使用，不传回扩展存储或任何第三方。

## 开发与验证

```sh
npm test
npm run check
npm run package
```
