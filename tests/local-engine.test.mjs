import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
process.env.TUBUGUAI_CONFIG = path.join(root, 'config.example.json');

test('本地发布引擎与平台校验规则完整，加载时不启动浏览器', async () => {
  const {pluginInfo} = await import('../src/plugin.mjs');
  const info = pluginInfo();
  assert.equal(info.source, 'bundled');
  assert.equal(info.version, '0.5.1');
  const load = name => import(pathToFileURL(path.join(info.dir,'lib',name+'.js')).href);
  const {chrome} = await import('../src/chrome-shim.mjs');
  globalThis.chrome = chrome;
  try {
    const {ADAPTERS} = await load('publish');
    const {PLATFORMS,validate} = await load('bundle');
    const ids = ['bilibili','xhs','douyin','channels','x','youtube','instagram'].sort();
    assert.deepEqual(Object.keys(ADAPTERS).sort(),ids);
    assert.deepEqual(Object.keys(PLATFORMS).sort(),ids);
    assert.ok(validate({ version:1, video:'成片.mp4', platforms:{xhs:{title:'',body:'正文'}} }).errors.length);
  } finally { delete globalThis.chrome; }
});

test('品牌、帮助页和图标随程序提供', () => {
  const {name} = JSON.parse(fs.readFileSync(process.env.TUBUGUAI_CONFIG));
  assert.equal(name,'兔不乖自媒体助手');
  for (const file of ['board.html','pages.html','help.html','tbg.js']) {
    assert.ok(fs.readFileSync(path.join(root,'src/web',file),'utf8').includes(name));
  }
  for (const size of [180,512]) {
    const data = fs.readFileSync(path.join(root,'src/web','icon-'+size+'.png'));
    assert.equal(data.readUInt32BE(16),size);
    assert.equal(data.readUInt32BE(20),size);
  }
});
