import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { HOST_PERMISSIONS } from "../lib/sites.js";
import { LANGUAGES, CATALOGS, validateAllCatalogs } from "../lib/i18n.js";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(readFileSync(resolve(root, "manifest.json"), "utf8"));
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));

if (manifest.manifest_version !== 3 || manifest.background.type !== "module") {
  throw new Error("Manifest V3 配置无效");
}
assert.equal(manifest.version, pkg.version, "manifest.json 与 package.json 版本号不一致");
assert.equal(manifest.default_locale, "en", "manifest.json 缺少有效的 default_locale");
assert.deepEqual(manifest.host_permissions, [...HOST_PERMISSIONS], "host_permissions 与站点配置不一致");
assert.deepEqual(manifest.content_scripts?.[0]?.matches, [...HOST_PERMISSIONS], "content_scripts.matches 与站点配置不一致");

const files = [
  manifest.background.service_worker,
  manifest.action.default_popup,
  ...Object.values(manifest.icons),
  ...manifest.content_scripts.flatMap(script => script.js),
  "I18N.md"
];
for (const path of files) {
  if (!existsSync(resolve(root, path))) throw new Error(`缺少文件：${path}`);
}

// 1. Validate Chrome MV3 _locales/*/messages.json
const manifestMsgKeys = [...JSON.stringify(manifest).matchAll(/__MSG_([A-Za-z0-9_]+)__/g)].map(match => match[1]);
const requiredManifestKeys = [...new Set(["extName", "extDescription", "actionTitle", ...manifestMsgKeys])];
for (const lang of LANGUAGES) {
  const messagesPath = resolve(root, "_locales", lang.chromeDir, "messages.json");
  assert.ok(existsSync(messagesPath), `缺少 Chrome 语言包：_locales/${lang.chromeDir}/messages.json`);
  const parsed = JSON.parse(readFileSync(messagesPath, "utf8"));
  for (const key of requiredManifestKeys) {
    assert.ok(
      typeof parsed?.[key]?.message === "string" && parsed[key].message.trim().length > 0,
      `_locales/${lang.chromeDir}/messages.json 缺少或为空的键：${key}`
    );
  }
}

// 2. Validate runtime i18n catalogs across all 16 languages
validateAllCatalogs();

// 3. Validate every data-i18n* attribute in popup/popup.html exists in all catalogs
const popupHtml = readFileSync(resolve(root, "popup/popup.html"), "utf8");
const htmlKeys = [...popupHtml.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g)].map(match => match[1]);
assert.ok(htmlKeys.length > 0, "popup/popup.html 未找到 data-i18n 键");
for (const key of new Set(htmlKeys)) {
  const [section, prop] = key.split(".");
  for (const lang of LANGUAGES) {
    assert.ok(
      typeof CATALOGS[lang.id]?.[section]?.[prop] === "string",
      `popup.html 引用的翻译键 ${key} 在 ${lang.id} 中缺失`
    );
  }
}

// 4. Validate every res.* messageKey referenced in page-client.js and worker.js exists in all catalogs
for (const relPath of ["lib/page-client.js", "lib/worker.js"]) {
  const source = readFileSync(resolve(root, relPath), "utf8");
  const resKeys = [...source.matchAll(/"(res\.[a-zA-Z0-9_]+)"/g)].map(match => match[1]);
  assert.ok(resKeys.length > 0, `${relPath} 未找到 res.* 消息键`);
  for (const key of new Set(resKeys)) {
    const [, prop] = key.split(".");
    for (const lang of LANGUAGES) {
      assert.ok(
        typeof CATALOGS[lang.id]?.res?.[prop] === "string",
        `${relPath} 引用的消息键 ${key} 在 ${lang.id} 中缺失`
      );
    }
  }
}

// 5. Validate all 16 localized READMEs exist, cross-link each other, and match current release version
for (const lang of LANGUAGES) {
  const readmePath = resolve(root, lang.readme);
  assert.ok(existsSync(readmePath), `缺少多语言文档：${lang.readme}`);
  const content = readFileSync(readmePath, "utf8");
  assert.ok(
    content.includes(`Release-v${manifest.version}-`),
    `${lang.readme} 的 Release 徽章版本号与 manifest.json (v${manifest.version}) 不一致`
  );
  for (const other of LANGUAGES) {
    if (other.id === lang.id) {
      assert.ok(content.includes(`**${other.label}**`), `${lang.readme} 缺少当前语种高亮 **${other.label}**`);
    } else {
      assert.ok(content.includes(`[${other.label}](${other.readme})`), `${lang.readme} 缺少指向 ${other.readme} 的互链`);
    }
  }
}

// 6. Syntax-check every JS / MJS file
function inspect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (["node_modules", "artifacts", ".git"].includes(entry.name)) continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) inspect(path);
    else if (/\.(?:js|mjs)$/.test(path)) execFileSync(process.execPath, ["--check", path], { stdio: "pipe" });
  }
}
inspect(root);
console.log(`Manifest、多站点权限、${LANGUAGES.length} 语种语言包与文档、资源文件和 JavaScript 语法检查通过。`);
