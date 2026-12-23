import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './feishu.mjs';
import { PROFILE } from './chrome-shim.mjs';

const bundled = fileURLToPath(new URL('../engine/', import.meta.url));
const usable = dir => dir && ['publish.js','bundle.js'].every(f => fs.existsSync(path.join(dir, 'lib', f)));

// 仅在用户明确指定扩展 ID 后，从专用浏览器已安装的扩展中选择版本。
export function storeDir() {
  if (!/^[a-p]{32}$/.test(config.extensionId || '')) return null;
  const base = path.join(PROFILE, 'Default', 'Extensions', config.extensionId);
  try {
    return fs.readdirSync(base).filter(n => /^\d+(\.\d+)*_\d+$/.test(n))
      .sort((a,b) => b.localeCompare(a,'en',{numeric:true}))
      .map(n => path.join(base,n)).find(usable) || null;
  } catch { return null; }
}

export function pluginInfo() {
  const source = config.plugin || (config.pluginDir ? 'local' : 'bundled');
  const dir = source === 'bundled' ? bundled : source === 'store' ? storeDir() : config.pluginDir;
  if (!usable(dir)) return { source: null };
  let version = null;
  try {
    const meta = source === 'bundled' ? 'package.json' : 'manifest.json';
    version = JSON.parse(fs.readFileSync(path.join(dir, meta), 'utf8')).version;
  } catch {}
  return { source, dir, version };
}

export function pluginDir() {
  const {dir} = pluginInfo();
  if (!dir) throw new Error('找不到发布引擎，请检查 engine 目录或自定义引擎配置。');
  return dir;
}
