import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { HOST_PERMISSIONS } from "../lib/sites.js";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(readFileSync(resolve(root, "manifest.json"), "utf8"));
if (manifest.manifest_version !== 3 || manifest.background.type !== "module") throw new Error("Manifest V3 配置无效");
assert.deepEqual(manifest.host_permissions, [...HOST_PERMISSIONS], "host_permissions 与站点配置不一致");
assert.deepEqual(manifest.content_scripts?.[0]?.matches, [...HOST_PERMISSIONS], "content_scripts.matches 与站点配置不一致");
const files = [manifest.background.service_worker, manifest.action.default_popup,
  ...Object.values(manifest.icons), ...manifest.content_scripts.flatMap(script => script.js)];
for (const path of files) if (!existsSync(resolve(root, path))) throw new Error(`缺少文件：${path}`);
function inspect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (["node_modules", "artifacts", ".git"].includes(entry.name)) continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) inspect(path);
    else if (/\.(?:js|mjs)$/.test(path)) execFileSync(process.execPath, ["--check", path], { stdio: "pipe" });
  }
}
inspect(root);
console.log("Manifest、多站点权限、资源文件和 JavaScript 语法检查通过。");
