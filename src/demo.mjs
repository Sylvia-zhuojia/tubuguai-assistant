// 演示模式：不接任何平台，用一份假数据把兔不乖自媒体助手网页跑起来。
//   node src/demo.mjs            生成 demo/ 目录（假配置、假数据库、假工程和封面），在 http://localhost:8788/?key=demo 打开
//   node src/demo.mjs --reset    重新生成假数据
// 演示数据只在 demo/ 里，不碰你的 data/hub.db 和 config.json。
import { demoCover } from './demo-cover.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const D = path.join(ROOT, 'demo'), PROJ = path.join(D, 'projects');
if (process.argv.includes('--reset')) fs.rmSync(D, { recursive: true, force: true });
fs.mkdirSync(PROJ, { recursive: true });
const cfg = { name: '兔不乖自媒体助手 · 演示', web: { port: 8788, key: 'demo' }, rootPath: PROJ, driver: 'direct', disabled: ['threads'], keepAlive: [],
  site: { name: '演示站点', base: 'http://localhost:8788' }, xHandle: 'demo' };
fs.writeFileSync(path.join(D, 'config.json'), JSON.stringify(cfg, null, 2));
process.env.TUBUGUAI_CONFIG = path.join(D, 'config.json');
process.env.TUBUGUAI_DB = path.join(D, 'hub.db');
const fresh = !fs.existsSync(process.env.TUBUGUAI_DB);

const { db, upsertEpisode, setTask, saveSnapshot, log, setMeta } = await import('./db.mjs');
await import('./followers.mjs');   // 建 followers 表

// 只更新自带的模拟工程，老版本用户也能看到新版封面。保留演示数据库和自定义文件。
for (let i = 0; i < 8; i++) {
  const dir = path.join(PROJ, 'demo-' + (i+1), '封面');
  fs.mkdirSync(dir, { recursive: true });
  for (const ratio of ['3x4','4x3']) {
    const dest = path.join(dir, 'cover-' + ratio + '.svg');
    const prev = fs.existsSync(dest) ? fs.readFileSync(dest, 'utf8') : '';
    if (prev && !prev.includes('href="data:image/webp;base64,') && !prev.includes('id="g" width="48"') && !prev.includes('SYLVIA  /  VOL.')) continue;
    const next = demoCover(i, ratio === '4x3');
    if (prev !== next) fs.writeFileSync(dest, next);
  }
}

if (fresh) {
  const DAY = 864e5, now = Date.now(), PL = ['bilibili', 'douyin', 'xhs', 'channels', 'instagram', 'youtube', 'x', 'zsz'];
  const bj = (t) => new Date(t + 8 * 3600e3).toISOString();
  const day = (t) => bj(t).slice(0, 10);
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const at18 = (offsetDays) => Date.parse(day(now + offsetDays * DAY) + 'T18:00:00+08:00');
  const EPS = [
    ['用 AI 做一支产品宣传片', '从脚本到成片 1 小时', -19], ['一个人的内容工作流', '选题、拍摄、剪辑、分发全公开', -15],
    ['AI 帮我读完 50 份财报', '提问模板直接抄', -12], ['给爸妈做一个防诈骗助手', '30 分钟搭好', -8],
    ['我的 Agent 记忆管理法', '用久了不变笨', -5], ['兔不乖的剪辑日记', '把一天剪成 60 秒', -1],
    ['兔不乖的工作台', '从选题到复盘', 1], ['AI 剪辑实测：哪家最省事', '六款工具横评', 4],
  ];
  const ins = db.prepare(`INSERT OR REPLACE INTO metrics (day, episode_id, platform, views, likes, comments, favorites, shares, extra, collected_at) VALUES (?,?,?,?,?,?,?,?,?,?)`);
  const insS = db.prepare(`INSERT OR REPLACE INTO samples (ts, episode_id, platform, views, likes, comments, favorites, shares) VALUES (?,?,?,?,?,?,?,?)`);
  const W = { bilibili: 0.09, douyin: 0.28, xhs: 0.16, channels: 0.06, instagram: 0.17, youtube: 0.02, x: 0.28, zsz: 0.01 };
  const IR = { bilibili: 0.035, douyin: 0.03, xhs: 0.12, channels: 0.03, instagram: 0.03, youtube: 0.02, x: 0.025, zsz: 0 };
  EPS.forEach(([t1, t2, off], i) => {
    const id = `demo-${i + 1}`, dir = path.join(PROJ, id), at = at18(off), name = `${t1}｜${t2}`;
    fs.mkdirSync(path.join(dir, '封面'), { recursive: true });
    const camp = `demo-${i + 1}`;
    const pj = { version: 1, id, episode: i + 1, name, nick: t1.slice(0, 10), schedule: new Date(at).toISOString(), covers: { '3x4': '封面/cover-3x4.svg', '4x3': '封面/cover-4x3.svg' },
      platforms: Object.fromEntries(PL.map(p => [p, { title: t1, desc: `${t2}。📚 演示站点：http://localhost:8788/help?utm_source=${p}&utm_medium=video&utm_campaign=${camp}`, tags: ['兔不乖', 'AI'] }])) };
    fs.writeFileSync(path.join(dir, 'publish.json'), JSON.stringify(pj, null, 2));
    upsertEpisode({ id, episode: i + 1, name, dir, schedule: pj.schedule }); saveSnapshot(id, pj, true);
    const planned = off > 2, future = off > 0;
    for (const p of PL) setTask(id, p, planned ? 'planned' : future ? (p === 'xhs' ? 'awaiting_user' : 'scheduled') : 'published', planned ? '' : future ? '定时' : '已发布', future ? {} : { url: `http://localhost:8788/p#/ep/${id}` });
    log(id, '', 'plan', '演示数据');
    if (future) return;
    const total = 6000 + rnd() * 26000;                      // 这一期最终播放
    for (let d = 0; d <= Math.min(-off, 30); d++) {
      const t = at + d * DAY + 16 * 3600e3, k = 1 - Math.exp(-(d + 0.6) / 2.2);
      for (const p of PL) { const v = Math.round(total * W[p] * k * (0.8 + rnd() * 0.4)), I = v * IR[p]; ins.run(day(t), id, p, v, Math.round(I * .5), Math.round(I * .1), Math.round(I * .3), Math.round(I * .1), '{}', new Date(t).toISOString()); }
    }
    for (let h = 6; h <= 72 && at + h * 3600e3 < now; h += 6) for (const p of PL) { const v = Math.round(total * W[p] * (1 - Math.exp(-(h / 24 + .1) / 2.2))); insS.run(new Date(at + h * 3600e3).toISOString().slice(0, 16), id, p, v, Math.round(v * IR[p] * .5), 0, 0, 0); }
    db.prepare('INSERT OR REPLACE INTO site_campaigns (campaign, sources, reg, vip, orders, revenue, updated_at) VALUES (?,?,?,?,?,?,?)').run(camp, 'bilibili,x,youtube', Math.round(total / 900), Math.round(total / 6000), Math.round(total / 6000), Math.round(total / 6000) * 499, new Date().toISOString());
  });
  const base = { bilibili: 15000, douyin: 12000, xhs: 18000, channels: 4300, instagram: 9000, youtube: 300, x: 5600, zsz: 3200 };
  const insF = db.prepare('INSERT OR REPLACE INTO followers (day, platform, total, gain, loss, source, collected_at) VALUES (?,?,?,?,?,?,?)');
  for (const p of Object.keys(base)) { let v = base[p]; for (let d = 40; d >= 0; d--) { const g = Math.round(base[p] * 0.0015 * (0.5 + rnd() * 1.5)); v += g; insF.run(day(now - d * DAY), p, v, g, 0, 'demo', new Date().toISOString()); } }
  const insD = db.prepare('INSERT OR REPLACE INTO site_daily (day, reg, vip, orders, revenue) VALUES (?,?,?,?,?)');
  for (let d = 30; d >= 0; d--) { const r = Math.round(20 + rnd() * 60), v = Math.round(r * (0.05 + rnd() * 0.1)); insD.run(day(now - d * DAY), r, v, v, v * 499); }
  const insC = db.prepare('INSERT OR REPLACE INTO site_channels (source, label, reg, vip, orders, revenue, updated_at) VALUES (?,?,?,?,?,?,?)');
  [['bilibili', 'B站', 820, 70], ['douyin', '抖音', 610, 31], ['xiaohongshu', '小红书', 540, 46], ['twitter', 'X', 380, 9], ['youtube', 'YouTube', 90, 4], ['other', '其他渠道', 160, 8]].forEach(([s, l, r, v]) => insC.run(s, l, r, v, v, v * 499, new Date().toISOString()));
  setMeta('siteCampaigns', 'on'); setMeta('metricsDay', new Date().toLocaleDateString('zh-CN')); setMeta('doctorDay', new Date().toLocaleDateString('zh-CN'));
  console.log('演示数据已生成：demo/');
}
const { startWeb } = await import('./web.mjs');
startWeb();
console.log('打开 http://localhost:8788/?key=demo （Ctrl+C 退出）');
