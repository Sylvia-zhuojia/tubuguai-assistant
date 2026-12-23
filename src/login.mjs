// 飞书验证码登录：打开兔不乖自媒体助手 → 点「发送验证码」→ 6 位码推到飞书群 → 输入后这台设备记住 30 天。
// 开启：config.web.login = "feishu"（需要已配 feishuWebhook）。口令 ?key= 仍然可用，作备用。
// 安全：验证码 5 分钟有效、只能用一次、输错 5 次作废；60 秒内只能发一次、每小时最多 10 次；
// 会话 token 随机 32 字节，库里只存哈希（data/sessions.json，不进 git）。
import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
import { notify } from './feishu.mjs';

const CODE_TTL = 5 * 60e3, SESSION_DAYS = 30, MAX_TRIES = 5, RESEND_MS = 60e3, MAX_PER_HOUR = 10;
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
let FILE = null, sessions = {}, pending = null, sends = [];

export function initLogin(root) {
  FILE = path.join(root, 'data', 'sessions.json');
  try { sessions = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { sessions = {}; }
}
const save = () => { const now = Date.now(); for (const k in sessions) if (sessions[k].exp < now) delete sessions[k]; fs.writeFileSync(FILE, JSON.stringify(sessions), { mode: 0o600 }); };
const cookie = (req, name) => ((req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`)) || [])[1];
const isHttps = req => req.headers['x-forwarded-proto'] === 'https' || /https/.test(req.headers['cf-visitor'] || '');
const ip = req => req.headers['cf-connecting-ip'] || req.socket.remoteAddress || '';

export function sessionOk(req) {
  const t = cookie(req, 'tbg_sess'); if (!t) return false;
  const s = sessions[sha(t)]; return !!(s && s.exp > Date.now());
}

function readBody(req) { return new Promise(r => { let b = ''; req.on('data', d => { b += d; if (b.length > 2000) req.destroy(); }); req.on('end', () => { try { r(JSON.parse(b || '{}')); } catch { r({}); } }); }); }

// 处理 /login 相关请求；不是登录路由返回 false
export async function handleLogin(req, res, u, send) {
  if (u.pathname === '/login' && req.method === 'GET') { send(res, 200, PAGE, 'text/html; charset=utf-8'); return true; }
  if (u.pathname === '/login/send' && req.method === 'POST') {
    const now = Date.now(); sends = sends.filter(t => now - t < 3600e3);
    if (pending && now - pending.at < RESEND_MS) { send(res, 429, { error: `刚发过，${Math.ceil((RESEND_MS - (now - pending.at)) / 1000)} 秒后再试` }); return true; }
    if (sends.length >= MAX_PER_HOUR) { send(res, 429, { error: '这一小时发得太多了，晚点再试' }); return true; }
    const code = String(crypto.randomInt(0, 1e6)).padStart(6, '0');
    pending = { hash: sha(code), at: now, tries: 0 }; sends.push(now);
    const who = ip(req), ua = String(req.headers['user-agent'] || '').match(/iPhone|iPad|Android|Macintosh|Windows/)?.[0] || '未知设备';
    await notify(`🔐 兔不乖自媒体助手登录验证码\n验证码：${code}\n5 分钟内有效 · ${ua} · ${who}\n不是你本人在登录就忽略，别把验证码告诉别人`, { quiet: true });
    send(res, 200, { ok: true }); return true;
  }
  if (u.pathname === '/login/verify' && req.method === 'POST') {
    const { code } = await readBody(req);
    if (!pending || Date.now() - pending.at > CODE_TTL) { pending = null; send(res, 400, { error: '验证码失效了，重新发一个' }); return true; }
    const ok = typeof code === 'string' && crypto.timingSafeEqual(Buffer.from(sha(code.trim())), Buffer.from(pending.hash));
    if (!ok) { if (++pending.tries >= MAX_TRIES) { pending = null; send(res, 400, { error: '错太多次了，重新发一个' }); } else send(res, 400, { error: `验证码不对，还能试 ${MAX_TRIES - pending.tries} 次` }); return true; }
    pending = null;
    const t = crypto.randomBytes(32).toString('base64url');
    sessions[sha(t)] = { exp: Date.now() + SESSION_DAYS * 864e5, at: new Date().toISOString(), ip: ip(req) }; save();
    send(res, 200, { ok: true }, 'application/json; charset=utf-8', { 'set-cookie': `tbg_sess=${t}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; SameSite=Lax${isHttps(req) ? '; Secure' : ''}` });
    return true;
  }
  return false;
}

const PAGE = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>登录兔不乖自媒体助手</title>
<link rel="icon" href="/static/icon-180.png?v=11"><style>
*{box-sizing:border-box}
body{margin:0;min-height:100svh;background:linear-gradient(122deg,#fff3f3,#eee9f4);display:grid;place-items:center;color:#492337;font:15px/1.55 -apple-system,'PingFang SC',sans-serif;padding:24px}
.c{width:min(880px,100%);display:grid;grid-template-columns:1fr 1fr;overflow:hidden;background:white;box-shadow:0 28px 80px -24px #602b5038;border-radius:30px}
.art{background:url('/static/sylvia-light.webp') center/cover}
.form{padding:54px clamp(30px,4vw,58px) 24px;display:flex;flex-direction:column}
.mm{width:60px}
h1{font-size:clamp(20px,2.4vw,28px);font-weight:650;margin:18px 0 5px}
p{margin:0 0 32px;color:#7e6473}
button,input{font:inherit;border-radius:14px;height:50px;width:100%;border:0}
button{cursor:pointer;background:#913958;color:white;font-weight:600}
button:disabled{background:#f1ebef;color:#89737e;cursor:default}
button#send{background:#fae8ee;color:#8a3456}
button#send:disabled{color:#937584}
input{border:1px solid #e7dae0;font:600 23px system-ui;text-align:center;letter-spacing:.4em;padding-left:.4em;margin:14px 0;color:#5f2b44}
:focus-visible{outline:3px solid #da97ad;outline-offset:2px}
.msg{min-height:30px;margin:12px 0 0;font-size:13px;color:#a23e47}
.ok{color:#197b67}
@media(max-width:720px){body{padding:16px}.c{max-width:380px;display:block;border-radius:22px}.art{height:clamp(140px,28svh,240px);background-position:50% 42%}.form{padding:23px 26px 8px}.mm{display:none}h1{margin:0 0 4px;font-size:22px}p{margin-bottom:20px}}
</style></head><body><main class="c">
<div class="art" role="img" aria-label="兔不乖 · 侧颜有光"></div>
<div class="form"><img class="mm" src="/static/sylvia-mark.png" alt="">
<h1>兔不乖自媒体助手</h1><p>使用飞书群收到的验证码登录</p>
<button id="send">发送验证码</button>
<input id="code" inputmode="numeric" aria-label="六位验证码" autocomplete="one-time-code" maxlength="6" placeholder="······">
<button id="go" disabled>进入工作台</button>
<div class="msg" id="msg" role="status"></div>
</div></main><script>
const $=id=>document.getElementById(id), msg=(t,ok)=>{$('msg').textContent=t;$('msg').className='msg'+(ok?' ok':'')};
let wait=0;
$('send').onclick=async()=>{ $('send').disabled=true;
  const r=await fetch('/login/send',{method:'POST'}).then(r=>r.json()).catch(()=>({error:'网络不通'}));
  if(r.ok){msg('已发到飞书，5 分钟内有效',1);$('code').focus();wait=60;const t=setInterval(()=>{$('send').textContent=--wait>0?wait+' 秒后可重发':'重新发送';if(wait<=0){clearInterval(t);$('send').disabled=false;}},1000);}
  else{msg(r.error||'发送失败');$('send').disabled=false;} };
$('code').oninput=()=>{$('code').value=$('code').value.replace(/\\D/g,'');$('go').disabled=$('code').value.length!==6;if($('code').value.length===6)$('go').click();};
$('go').onclick=async()=>{ $('go').disabled=true;
  const r=await fetch('/login/verify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:$('code').value})}).then(r=>r.json()).catch(()=>({error:'网络不通'}));
  if(r.ok){msg('登录成功',1);location.href='/';} else {msg(r.error||'验证失败');$('code').value='';$('code').focus();} };
</script></body></html>`;

