// 演示专用封面。只用片名、分镜和时间线，横竖版分别排版。
const designs = [
  ['产品宣传片', '从脚本到成片', '#263c51', '#95e1d5', '#ffa884'],
  ['内容工作流', '一个人的编辑部', '#353149', '#c6bfff', '#ffbe92'],
  ['AI 读财报', '50 份财报实测', '#1e414b', '#91e5cc', '#e7d567'],
  ['防诈助手', '给爸妈的工具', '#4a2c38', '#ffbcae', '#f9dd87'],
  ['记忆管理', '我的 Agent 笔记', '#292f52', '#b5bcff', '#f7a6ca'],
  ['剪辑日记', '把一天剪成 60 秒', '#222539', '#a7caff', '#ff9675'],
  ['创作手记', '从选题到复盘', '#ffeef0', '#e29aad', '#fff3df',
    { fade: '#edbccb', ink: '#652c48', caption: '#88435d', stroke: '#ab5775', paper: '#fffaf7' }],
  ['剪辑实测', '六款工具横评', '#3c2c52', '#c8abff', '#ffabbb'],
];
const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
export function demoCover(index, wide=false) {
  const [title, sub, base, soft, warm, palette = {}] = designs[index];
  const { fade, ink = 'white', caption = soft, stroke = base, paper = '#fff3e2' } = palette;
  const accent = fade ? stroke : warm;
  const [w,h] = wide ? [960,720] : [720,960];
  const art = [
    // 分镜
    `<g transform="rotate(-9 300 178)">
      ${repeat(3, i=>`<g transform="translate(${i*67+54} ${i*33+5})">
        <rect width="360" height="254" rx="20" fill="${[soft,warm,paper][i]}" stroke="${stroke}" stroke-width="7"/>
        <path d="M26 26H334V200H26Z" fill="${soft}"/>
        <circle cx="242" cy="98" r="48" fill="${warm}"/>
        <path fill="${stroke}" d="M26 166L125 80L204 154L260 133L334 173V200H26Z"/>
        <path d="M32 227H160M298 227H326" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
      </g>`)}
    </g>`,
    // 音轨
    `<g transform="translate(10 168)">
      ${repeat(55,i=>{const r = 14 + Math.pow(Math.sin(i*.18),2)*(46+84*Math.abs(Math.cos(i*.42+index)));return `<path d="M${i*10.8} ${-r}v${r*2}" stroke="${i>32?warm:soft}" stroke-width="7" stroke-linecap="round"/>`})}
      <path d="M0 0H590" stroke="white" opacity=".45" stroke-width="2"/>
    </g>`,
    // 视频剪辑时间线
    `<g transform="translate(0 14)">
      ${repeat(41,i=>`<path d="M${15*i} 5V${i%5?15:26}" stroke="#fff" opacity=".63" stroke-width="3"/>`)}
      ${repeat(4,i=>`<g transform="translate(${i*151} 45)">
        <rect width="143" height="109" rx="8" fill="${[soft,'#ffd7b3',warm,'#e9c9e1'][i]}"/>
        <circle cx="${45+14*i}" cy="43" r="21" fill="#fff8de"/>
        <path d="M0 85L${38+i*15} 45L100 82L143 64V109H0Z" fill="${base}" opacity=".68"/>
      </g>`)}
      <rect y="167" width="189" height="45" fill="${soft}" rx="8"/><rect x="199" y="167" width="320" height="45" fill="${warm}" rx="8"/>
      ${repeat(74,i=>{const r=6+Math.abs(Math.sin(i*.23)*Math.cos(i*.57))*36;return `<path d="M${4+8*i} ${274-r}v${2*r}" stroke="${soft}" stroke-width="5" stroke-linecap="round"/>`})}
      <path d="M351 -8h42v22l-21 20-21-20Z" fill="white"/><path d="M372 22V331" stroke="white" stroke-width="4"/>
    </g>`
  ][index%3];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="PingFang SC, Microsoft YaHei, sans-serif">
    ${fade ? `<defs><linearGradient id="wash" x2="60%" y2="100%">
      <stop stop-color="${base}"/><stop offset="1" stop-color="${fade}"/>
    </linearGradient></defs>
    ` : ''}<rect width="100%" height="100%" fill="${fade ? 'url(#wash)' : base}"/>
    <circle cx="${w-79}" cy="76" r="14" fill="${accent}"/>
    <path d="M${w-210} 76h92" stroke="${accent}" stroke-width="5"/>
    <g transform="translate(56 ${wide?270:257})">
      <text fill="${ink}" font-weight="800" font-size="${wide?85:121}" letter-spacing="3">${title}</text>
      <text fill="${caption}" font-size="${wide?36:42}" y="84" font-weight="500">${sub}</text>
    </g>
    <g transform="${wide?'translate(488 208) scale(.7)':'translate(60 435)'}">${art}</g>
    <text x="56" y="${h-52}" font-family="Arial,sans-serif" font-size="22" letter-spacing="6" fill="${ink}" opacity=".7">SYLVIA  /  VOL. 0${index+1}</text>
  </svg>`;
}
