// 兔不乖自媒体助手 · iPhone 小组件（Scriptable）
// 用法：App Store 装 Scriptable → 新建脚本 → 粘贴本文件 → 桌面 / 锁屏添加 Scriptable 小组件，脚本选它。
// 支持：桌面小号 / 中号 / 大号，锁屏长条 / 圆形 / 单行。点小组件打开兔不乖自媒体助手。
// 兔不乖自媒体助手地址和小组件口令（config.web.widgetToken）：从兔不乖自媒体助手的 /widget 页面复制的版本已经填好。
// 头像取 config.web.avatar，署名取 config.web.owner；封面是最新一期的。
const TUBUGUAI = '__TUBUGUAI_URL__';
const TOKEN = '__WIDGET_TOKEN__';

const C = {
  bg1: Color.dynamic(new Color('#fff7f5'), new Color('#24211b')),
  bg2: Color.dynamic(new Color('#f1e2ef'), new Color('#1b211c')),
  card: Color.dynamic(new Color('#ffffff', 0.72), new Color('#ffffff', 0.08)),
  ink: Color.dynamic(new Color('#442438'), new Color('#f2eee6')),
  dim: Color.dynamic(new Color('#86697a'), new Color('#a39b8b')),
  up: Color.dynamic(new Color('#2e8b3d'), new Color('#7ee0a0')),
  down: Color.dynamic(new Color('#c0392b'), new Color('#ff8a80')),
  gold: Color.dynamic(new Color('#9e4267'), new Color('#ffb4ce')),
  white: Color.white(), white70: new Color('#ffffff', 0.78), upW: new Color('#b6f5c5'),
};
const fmt = n => (n == null ? '–' : Number(n).toLocaleString('en-US'));
const sign = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmt(Math.abs(n || 0));
const money = n => '¥' + fmt(Math.round(n || 0));
const salesMoney = n => n == null ? '–' : '¥' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const short = n => (n >= 1e4 ? (n / 1e4).toFixed(n >= 1e5 ? 0 : 1) + '万' : fmt(n));
const fam = config.widgetFamily || 'medium';
const LOCK = fam.startsWith('accessory');

// ───── 取数据和图片（失败时用上一次的缓存） ─────
const fm = FileManager.local(), dir = fm.cacheDirectory(), cache = n => fm.joinPath(dir, `tubuguai-${n}`);
const api = (p) => `${TUBUGUAI}${p}${p.includes('?') ? '&' : '?'}t=${encodeURIComponent(TOKEN)}`;
// 小组件每次刷新只有约 30 秒：数据、头像、封面同时请求，每个最多等 8 秒；拉不到就用上次的缓存
const T = 8;
async function getData() {
  try {
    const r = new Request(api('/api/widget')); r.timeoutInterval = T;
    const d = await r.loadJSON();
    if (!d || !d.fans) throw new Error(d && d.error || '没有数据');
    fm.writeString(cache('data.json'), JSON.stringify(d));
    return { d, stale: false };
  } catch (e) {
    try { return { d: JSON.parse(fm.readString(cache('data.json'))), stale: true }; } catch { return { d: null, stale: true }; }
  }
}
async function img(k, w = 400) {
  const f = cache(`${k}.jpg`);
  try { const r = new Request(api(`/api/widget/img?k=${k}&w=${w}`)); r.timeoutInterval = T; const i = await r.loadImage(); fm.writeImage(f, i); return i; } catch {}
  try { return fm.fileExists(f) ? fm.readImage(f) : null; } catch { return null; }
}
const [{ d: data, stale }, AVATAR_IMG, COVER_IMG] = await Promise.all([
  getData(),
  LOCK ? null : img('avatar', 200),
  LOCK || fam === 'small' ? null : img('4x3', 480),
]);

// 未自定义头像时，离线使用品牌图标
function rabbitIcon() {
  return Image.fromData(Data.fromBase64String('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'));
}

// 锁屏用：系统图标、短数字、进度环
function sym(name, size) { const s = SFSymbol.named(name); s.applyFont(Font.systemFont(size)); return s.image; }
const signShort = n => (n > 0 ? '+' : n < 0 ? '−' : '') + short(Math.abs(n || 0));
function ring(k) {
  const S = 120, r = 52, ctx = new DrawContext(); ctx.size = new Size(S, S); ctx.opaque = false; ctx.respectScreenScale = true;
  const arc = (from, to, alpha) => { const p = new Path(), N = 72; for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (from + (to - from) * i / N) * Math.PI * 2, pt = new Point(S / 2 + r * Math.cos(a), S / 2 + r * Math.sin(a)); i ? p.addLine(pt) : p.move(pt); }
    ctx.addPath(p); ctx.setStrokeColor(new Color('#ffffff', alpha)); ctx.setLineWidth(9); ctx.strokePath(); };
  arc(0, 1, 0.25); if (k > 0) arc(0, k, 1);
  return ctx.getImage();
}

// ───── 小工具 ─────
function text(st, s, size, color = C.ink, weight = 'bold') {
  const t = st.addText(String(s));
  t.font = weight === 'bold' ? Font.boldRoundedSystemFont(size) : weight === 'heavy' ? Font.heavyRoundedSystemFont(size) : Font.mediumRoundedSystemFont(size);
  t.textColor = color; t.lineLimit = 1; t.minimumScaleFactor = 0.6;
  return t;
}
const deltaColor = (n, onDark) => (n > 0 ? (onDark ? C.upW : C.up) : n < 0 ? C.down : onDark ? C.white70 : C.dim);
function avatarImg(st, size, ring) {
  const a = st.addImage(AVATAR || rabbitIcon()); a.imageSize = new Size(size, size);
  if (AVATAR) { a.cornerRadius = size / 2; if (ring) { a.borderWidth = 2; a.borderColor = ring; } }
  return a;
}
function header(w, onDark) {
  const h = w.addStack(); h.centerAlignContent();
  avatarImg(h, 22, onDark ? C.white : new Color('#ffffff'));
  h.addSpacer(6);
  text(h, data.owner || data.name || '兔不乖自媒体助手', 13, onDark ? C.white : C.ink);
  if (data.owner) { h.addSpacer(4); text(h, '· ' + (data.name || '兔不乖自媒体助手'), 11, onDark ? C.white70 : C.dim, 'medium'); }
  h.addSpacer();
  const t = new Date(data.now); text(h, (stale ? '⚠︎ ' : '') + `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`, 11, stale ? C.down : onDark ? C.white70 : C.dim, 'medium');
}
function fansBlock(st, size, onDark) {
  text(st, '全平台粉丝', 11, onDark ? C.white70 : C.dim, 'medium');
  text(st, fmt(data.fans.total), size, onDark ? C.white : C.ink, 'heavy');
  const r = st.addStack(); r.centerAlignContent();
  text(r, '今日 ', 11, onDark ? C.white70 : C.dim, 'medium'); text(r, sign(data.fans.today), 12, deltaColor(data.fans.today, onDark));
  r.addSpacer(7); text(r, '7天 ', 11, onDark ? C.white70 : C.dim, 'medium'); text(r, sign(data.fans.week), 12, deltaColor(data.fans.week, onDark));
}
function siteRows(st) {
  const s = data.site; if (!s) return;
  text(st, s.salesOnly ? `${s.name} · ${s.dataThrough ? '截至 ' + s.dataThrough.slice(5) : '未同步'}` : `${s.name} · 近 7 天`, 10.5, C.dim, 'medium'); st.addSpacer(2);
  const r = st.addStack(); r.centerAlignContent();
  if (s.salesOnly) { text(r, `7天支付 ${salesMoney(s.revenue)}`, 12, C.gold); r.addSpacer(6); text(r, `订单 ${fmt(s.orders)}`, 12, C.ink); return; }
  text(r, `注册 ${fmt(s.reg)}`, 12, C.ink); r.addSpacer(6); text(r, `会员 ${fmt(s.vip)}`, 12, C.ink); r.addSpacer(6); text(r, money(s.revenue), 12, C.gold);
}
function platformGrid(st, cols, size = 13, rows = 2) {
  // 最多 rows 行：平台多了只留粉丝最多的几个（顺序不变），总数里照样算全部
  let ps = data.platforms || [];
  if (ps.length > cols * rows) { const keep = new Set([...ps].sort((a, b) => b.total - a.total).slice(0, cols * rows).map(p => p.id)); ps = ps.filter(p => keep.has(p.id)); }
  for (let i = 0; i < ps.length; i += cols) {
    const row = st.addStack();
    ps.slice(i, i + cols).forEach((p, j) => {
      if (j) row.addSpacer();
      const c = row.addStack(); c.layoutVertically();
      text(c, p.name, 10, C.dim, 'medium');
      const v = c.addStack(); v.centerAlignContent(); text(v, short(p.total), size, C.ink); v.addSpacer(3); text(v, sign(p.today), 10, deltaColor(p.today));
    });
    if (i + cols < ps.length) st.addSpacer(6);
  }
}
function coverCard(st, cover, w, h) {
  const box = st.addStack(); box.layoutVertically();
  if (cover) { const i = box.addImage(cover); i.imageSize = new Size(w, h); i.cornerRadius = 10; i.applyFillingContentMode(); }
  box.addSpacer(5);
  const r = box.addStack(); r.centerAlignContent();
  text(r, '最新 ', 10.5, C.dim, 'medium'); text(r, fmt(data.latest.views), 12, C.ink); text(r, ' 播放', 10.5, C.dim, 'medium');
}
const bgGradient = () => { const g = new LinearGradient(); g.colors = [C.bg1, C.bg2]; g.locations = [0, 1]; return g; };

// ───── 组装 ─────
const w = new ListWidget();
w.url = TUBUGUAI;
w.refreshAfterDate = new Date(Date.now() + 20 * 60e3);
const AVATAR = data && data.avatar ? AVATAR_IMG : null;
const COVER = data && data.latest ? COVER_IMG : null;

if (!data) {
  w.backgroundGradient = bgGradient();
  text(w, '🐰 连不上兔不乖自媒体助手', 14); w.addSpacer(4); text(w, '检查兔不乖自媒体助手地址和小组件口令', 11, C.dim, 'medium');
} else if (fam === 'accessoryInline') {
  // 锁屏单行（时间上方）：系统只取一行文字和一个图标
  w.addText(`🐰 ${fmt(data.fans.total)} · 今日 ${sign(data.fans.today)}`);
} else if (fam === 'accessoryCircular') {
  // 圆形：今日涨粉 + 进度环（今天 / 近 7 天日均，满一圈 = 比平时涨得多）
  w.addAccessoryWidgetBackground = true;
  const avg = Math.max(1, (data.fans.week || 0) / 7), k = Math.max(0, Math.min(1, (data.fans.today || 0) / avg));
  w.backgroundImage = ring(k);
  const s = w.addStack(); s.layoutVertically(); s.centerAlignContent();
  const ic = s.addStack(); ic.addSpacer(); const im = ic.addImage(sym('leaf.fill', 10)); im.imageSize = new Size(10, 10); ic.addSpacer();
  const b = s.addText(signShort(data.fans.today)); b.font = Font.heavyRoundedSystemFont(16); b.minimumScaleFactor = 0.5; b.centerAlignText();
  const a = s.addText('今日'); a.font = Font.mediumRoundedSystemFont(9); a.textOpacity = 0.75; a.centerAlignText();
} else if (fam === 'accessoryRectangular') {
  // 长条：粉丝（大）+ 今日；最新一期；站点 7 天
  w.addAccessoryWidgetBackground = true; w.setPadding(4, 8, 4, 8);
  const l1 = w.addStack(); l1.centerAlignContent();
  const ic = l1.addImage(sym('leaf.fill', 13)); ic.imageSize = new Size(13, 13); l1.addSpacer(4);
  const n = l1.addText(fmt(data.fans.total)); n.font = Font.heavyRoundedSystemFont(17); n.minimumScaleFactor = 0.7; n.lineLimit = 1;
  l1.addSpacer();
  const d = l1.addText(sign(data.fans.today)); d.font = Font.boldRoundedSystemFont(13); d.lineLimit = 1;
  if (data.latest) {
    const l2 = w.addStack(); l2.centerAlignContent();
    const i2 = l2.addImage(sym('play.rectangle.fill', 10)); i2.imageSize = new Size(11, 10); l2.addSpacer(4);
    const h = data.latest.hours; const age = h == null ? '' : h < 1 ? ' · 刚发布' : h < 48 ? ` · ${h} 小时` : ` · ${Math.round(h / 24)} 天`;
    const t2 = l2.addText(`${fmt(data.latest.views)} 播放${age}`); t2.font = Font.mediumRoundedSystemFont(12); t2.lineLimit = 1; t2.minimumScaleFactor = 0.7;
  }
  if (data.site) {
    const l3 = w.addStack(); l3.centerAlignContent();
    const i3 = l3.addImage(sym('yensign.circle.fill', 10)); i3.imageSize = new Size(10, 10); l3.addSpacer(4);
    const t3 = l3.addText(data.site.salesOnly ? `7天支付 ${salesMoney(data.site.revenue)} · 订单 ${fmt(data.site.orders)}` : `7天 ${money(data.site.revenue)} · 会员 ${fmt(data.site.vip)}`); t3.font = Font.mediumRoundedSystemFont(12); t3.lineLimit = 1; t3.minimumScaleFactor = 0.7;
  }
} else if (fam === 'small') {
  w.backgroundGradient = bgGradient(); w.setPadding(13, 14, 13, 14);
  const h = w.addStack(); h.centerAlignContent(); avatarImg(h, 30, new Color('#ffffff')); h.addSpacer(7);
  const who = h.addStack(); who.layoutVertically(); text(who, data.owner || data.name || '兔不乖自媒体助手', 12); text(who, stale ? '⚠︎ 旧数据' : (data.owner ? data.name || '兔不乖自媒体助手' : ''), 10, stale ? C.down : C.dim, 'medium');
  w.addSpacer();
  fansBlock(w, 26);
  if (data.site) { w.addSpacer(3); const r = w.addStack(); text(r, data.site.salesOnly ? '7天支付 ' : '7天 ', 10.5, C.dim, 'medium'); text(r, data.site.salesOnly ? salesMoney(data.site.revenue) : money(data.site.revenue), 11, C.gold); text(r, data.site.salesOnly ? ` · 订单 ${fmt(data.site.orders)}` : ` · 会员 ${fmt(data.site.vip)}`, 10.5, C.dim, 'medium'); }
} else if (fam === 'medium') {
  w.backgroundGradient = bgGradient(); w.setPadding(13, 15, 13, 15);
  header(w); w.addSpacer(8);
  const body = w.addStack();
  const left = body.addStack(); left.layoutVertically();
  fansBlock(left, 28); left.addSpacer(); siteRows(left);
  body.addSpacer();
  if (data.latest) coverCard(body, COVER, 124, 93);
} else {
  w.backgroundGradient = bgGradient(); w.setPadding(16, 16, 15, 16);
  header(w); w.addSpacer(12);
  fansBlock(w, 32); w.addSpacer(12);
  const grid = w.addStack(); grid.layoutVertically(); grid.backgroundColor = C.card; grid.cornerRadius = 14; grid.setPadding(10, 12, 10, 12);
  platformGrid(grid, 3); w.addSpacer(12);
  if (data.latest) {
    const r = w.addStack(); r.centerAlignContent();
    if (COVER) { const i = r.addImage(COVER); i.imageSize = new Size(112, 84); i.cornerRadius = 10; r.addSpacer(10); }
    const c = r.addStack(); c.layoutVertically();
    text(c, '最新一期', 10.5, C.dim, 'medium'); c.addSpacer(2);
    const t = c.addText(data.latest.title); t.font = Font.boldRoundedSystemFont(13); t.textColor = C.ink; t.lineLimit = 2;
    c.addSpacer(4);
    const v = c.addStack(); v.centerAlignContent(); text(v, fmt(data.latest.views), 15, C.ink, 'heavy'); text(v, ' 播放', 11, C.dim, 'medium');
    if (data.latest.hours != null) { v.addSpacer(6); text(v, data.latest.hours < 1 ? '刚发布' : data.latest.hours < 48 ? `${data.latest.hours} 小时` : `${Math.round(data.latest.hours / 24)} 天`, 10.5, C.dim, 'medium'); }
  }
  w.addSpacer(); siteRows(w);
}

if (config.runsInWidget) Script.setWidget(w);
else await (fam === 'small' ? w.presentSmall() : fam === 'large' ? w.presentLarge() : w.presentMedium());
Script.complete();
