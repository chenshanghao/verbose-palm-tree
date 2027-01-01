'use strict';

const root = document.getElementById('root'),
  modal = document.getElementById('modal'),
  toastEl = document.getElementById('toast');
const I = (name, n = 18) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none">${ICONS[name] || ''}</svg>`;
const B = (a, txt, cls = '', label = '') =>
  `<button type="button" data-a="${a}" class="${cls}" ${label ? 'aria-label="' + label + '" title="' + label + '"' : ''}>${txt}</button>`;
const by = (id) => document.getElementById(id),
  pad = (x) => String(x).padStart(2, '0'),
  clock = (t) =>
    [...(t >= 3600 ? [Math.floor(t / 3600)] : []), Math.floor(t / 60) % 60, t % 60].map(pad).join(':');
const level = ['基础', '进阶', '挑战'],
  titles = ['问诊查体', '辅助检查', '临床诊断', '处方处置', '训练复盘'],
  DB = 'linjing.clinic.training.v1';
const fresh = (id) => ({
  id,
  seed: Math.floor(100000 * Math.random()),
  sec: 0,
  step: 0,
  far: 0,
  tab: 0,
  actions: [],
  current: '',
  orders: [],
  cart: [],
  skip: false,
  dx: '',
  evidence: [],
  dest: -1,
  rx: [],
  noRx: false,
  advice: '',
  transfer: false,
});
let db = { current: 0, drafts: {}, records: [], motion: true },
  saved = true;
try {
  let p = JSON.parse(localStorage.getItem(DB));
  if (p && p.drafts && Array.isArray(p.records) && CASES[p.current]) db = p;
} catch {
  saved = false;
}
let c,
  s,
  view = 'case',
  lastRecord = null,
  tabTest = 0,
  cat = '全部',
  filter = '全部',
  tag = '全部',
  query = '',
  dialogMode = '',
  busy = false,
  form = {},
  orderTimer,
  tipTime;
function choose(id) {
  c = CASES[id];
  s = db.drafts[id] || (db.drafts[id] = fresh(id));
  db.current = id;
  tabTest = s.orders.length && s.cart.length === 0 ? 1 : 0;
  cat = '全部';
  view = 'case';
  lastRecord = null;
}
choose(db.current);
function save() {
  try {
    localStorage.setItem(DB, JSON.stringify(db));
    saved = true;
  } catch {
    saved = false;
  }
}
function toast(t) {
  clearTimeout(tipTime);
  toastEl.innerHTML = t;
  toastEl.classList.add('on');
  tipTime = setTimeout(() => toastEl.classList.remove('on'), 3100);
}
const ordered = () => s.orders.flatMap((o) => o.items);
const qcount = (t) => s.actions.filter((k) => k[0] === t).length;
const select = (id, arr, val, blank = '', cl = '') =>
  `<select id="${id}" class="${cl}" aria-label="${blank || id}">${blank ? '<option value="">' + blank + '</option>' : ''}${arr
    .map((o) => {
      let [k, v] = Array.isArray(o) ? o : [o, o];
      return `<option value="${k}" ${String(k) === String(val) ? 'selected' : ''}>${v}</option>`;
    })
    .join('')}</select>`;
const logo = `<svg width="39" height="39" viewBox="0 0 44 44" fill="none" aria-hidden="true"><rect width="44" height="44" rx="13" fill="#099b89"/><path d="M17 8h10v9h9v10h-9v9H17v-9H8V17h9Z" fill="white" stroke="white" stroke-linejoin="round" stroke-width="2"/><path d="M5 23h11l3-6 5 11 3-5h12" stroke="#079e8d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function header() {
  return `<header><div class="wrap bar"><div class="brand">${logo}临境医训</div><nav>${[
    ['case', 'Stethoscope', '模拟诊室'],
    ['bank', 'LibraryBig', '病例库'],
    ['history', 'History', '训练记录'],
  ]
    .map(([a, ic, t]) =>
      B(
        'view:' + a,
        I(ic, 19) + t,
        (view === 'result' ? (lastRecord ? 'history' : 'case') : view) === a ? 'active' : '',
      ),
    )
    .join(
      '',
    )}</nav><div class="tools">${B('help', I('CircleHelp', 19) + '<span>使用指南</span>', 'subtle', '使用指南')}<i></i>${B('prefs', '<img class="avatar" src="' + DOCTOR + '" alt=""><b>训练医师</b>' + I('ChevronDown', 15), 'profile', '训练偏好')}</div></div></header>`;
}
function levelBadge(v) {
  return `<span class="level l${v}"><i><b></b><b></b><b></b></i>${level[v]}</span>`;
}
function mainTitle() {
  return `<div class="title"><div class="titleL"><span class="caseNum">病例 ${pad(c.id + 1)}</span><h1>${c.title}</h1><span class="dept">${c.dept}</span>${levelBadge(c.level)}</div><div class="titleR">${B('pause', I('Timer', 19) + '<span id="clock">' + clock(s.sec) + '</span>' + I('Pause', 16), 'time', '暂停训练')}${B('demo:' + c.id, I('CirclePlay', 18) + '跟诊示范', 'demoBtn', '跟诊示范')}${B('view:bank', I('ArrowLeftRight', 16) + '切换病例', 'outline switch')}</div></div>`;
}
function vitals() {
  const v = c.v,
    items = [
      ['体温', 'Thermometer', '°C', '#f08a42', v[0] >= 37.5],
      ['心率', 'HeartPulse', '次/分', '#e75871', v[1] > 100],
      ['血压', 'Activity', 'mmHg', '#4988dc', +v[2].split('/')[0] >= 140],
      ['呼吸', 'Wind', '次/分', '#8071db', v[3] > 20],
      ['血氧饱和度', 'Droplets', '%', '#12a7bc', false],
      ['疼痛评分', 'Gauge', '/ 10', '#12a68c', false],
    ];
  return `<div class="vitals"><div class="vhead"><b>${I('Activity', 19)}生命体征</b>${trace()}</div><div class="metrics">${items.map(([label, ic, unit, col, hi], j) => `<div><small><span style="color:${col}">${I(ic, 17)}</span>${label}</small><div class="metric ${hi ? 'hi' : ''}"><strong>${v[j]}</strong>${hi ? I('ArrowUp', 16) : ''}<em>${unit}</em></div></div>`).join('')}</div></div>`;
}
function stage() {
  const k = s.current,
    ans = k && s.step === 0 ? c[k[0]][+k[1]] : null,
    isExam = ans && k[0] === 'e';
  let text = c.quote,
    talking = !!ans && !isExam,
    sub = '',
    art = '',
    t = '';
  if (ans) {
    text = ans[2];
    if (isExam) {
      art = ans[3];
      t = ans[0];
      sub = ans[1];
    }
  }
  if (s.step === 1 && tabTest && ordered().length) {
    let id = s.resultKey || ordered()[0];
    art = testAnim(id);
    t = TESTS[id][0];
    sub = '检查完成 · 动态示意';
    text = summary(c, id);
  }
  if (s.step === 2) {
    art = 'dx';
    t = '综合研判';
    sub = '诊断推理示意';
    text = '“' + c.quote + '”';
  }
  if (s.step === 3) {
    art = s.dest === 2 ? 'ambulance' : s.rx.length ? 'rx' : 'none';
    t = s.dest === 2 ? '急诊交接' : s.rx.length ? '模拟处方' : '处置计划';
    sub = '门诊处置示意';
    text = '拟诊为' + s.dx + '。' + (s.actions.includes('q5') ? c.q[5][2] : '用药与过敏史尚未核实。');
  }
  return `<div class="scene"><img class="portrait" alt="${c.name}的模拟就诊场景" src="${ART[0][c.id]}">${talking ? '<img class="portrait speaking" src="' + ART[1][c.id] + '" alt="">' : ''}${art ? animPanel(art, t, sub) : ''}<div class="sceneTop"><span class="live"><i></i>${s.transfer ? '转运已启动' : isExam ? '查体中' : talking ? '回答中' : s.step ? '模拟演示' : '接诊中'}</span>${B('enlarge', I('Maximize', 17), 'expand', '放大演示')}</div><div class="nameplate"><b>${c.name}</b><i></i><span>${c.sex}</span><span>${c.age} 岁</span><span>${c.kg} kg</span></div></div><div class="speech">${art ? I(isExam ? 'Stethoscope' : 'ClipboardList', 23) : wave()}<span class="caption" aria-live="polite">${text}</span>${B('again', I('RotateCcw', 17), 'subtle', '重播本段动画')}</div>`;
}
function steps() {
  return `<div class="steps">${titles.map((a, i) => B('step:' + i, '<span>' + (i < s.step ? I('Check', 16) : i + 1) + '</span>' + a, i === s.step ? 'now' : i < s.step ? 'past' : '')).join('<i></i>')}</div>`;
}
const recordBtn = () =>
  B(
    'notes',
    I('NotebookText', 17) +
      '病历夹' +
      (s.actions.length + ordered().length
        ? '<b>' + (s.actions.length + ordered().length) + '</b>'
        : ''),
    'notes',
  );
const tab = (k, t, ic, n = '') =>
  B('tab:' + k, I(ic, 18) + t + (n ? '<small>' + n + '</small>' : ''), s.tab === k ? 'sel' : '');
function historyTake() {
  let ex = s.tab === 1,
    type = ex ? 'e' : 'q',
    data = c[type];
  let icons = ex
    ? ['ScanSearch', 'Stethoscope', 'Hand', 'HeartPulse']
    : ['Clock3', 'MessageCircleMore', 'Activity', 'ClipboardPlus', 'Users', 'Pill'];
  return `<div class="inner"><div class="row between"><div class="tabs">${tab(0, '病史采集', 'MessagesSquare', qcount('q') + '/6')}${tab(1, '体格检查', 'Stethoscope', qcount('e') + '/4')}</div>${recordBtn()}</div>
 <div class="lead">${ex ? '选择查体项目，观察体征并记录所见。' : '选择问题与患者交流，回答将自动记入病历夹。'}</div>
 <div class="questions ${ex ? 'ex' : ''}">${data
   .map(([name, txt, res], i) => {
     let k = type + i,
       done = s.actions.includes(k);
     return B(
       'ask:' + k,
       `<span class="qicon tone${i}">${I(icons[i], 20)}</span><span class="qtext"><b>${name}</b><span>${txt}</span></span>${done ? I('CircleCheck', 20) : I('ChevronRight', 19)}${s.current === k ? '<span class="mobileReply">' + res + '</span>' : ''}`,
       'question ' + (done ? 'done ' : '') + (s.current === k ? 'selected' : ''),
     );
   })
   .join('')}</div>${ex ? '<p class="soft">已完成的项目可再次点击，回看查体演示。</p>' : ''}</div>`;
}

function labHTML(c, k) {
  let val = lab(c, k);
  return typeof val === 'string'
    ? '<div class="finding">' + val + '</div>'
    : `<table><thead><tr><th>项目</th><th>结果</th><th>参考</th></tr></thead><tbody>${val.map(([a, b, d, f]) => `<tr><td>${a}</td><td class="${f ? 'red' : ''}">${b} ${f === '↑' ? f : ''}</td><td>${d}</td></tr>`).join('')}</tbody></table>`;
}
function reports(c, s, selectable = true) {
  return s.orders
    .slice()
    .reverse()
    .map(
      (o) =>
        `<div class="reportOrder"><small>${o.code}　·　${o.priority}　·　${o.purpose}　${o.transfer ? '转运后模拟' : ''}</small>${o.items.map((k) => `<div class="report">${selectable ? B('preview:' + k, '<b>' + I(TESTS[k][4], 17) + TESTS[k][0] + '</b><small>' + TESTS[k][2] + ' · ' + TESTS[k][3] + I('ScanEye', 17) + '</small>', 'reportH') : '<h4>' + TESTS[k][0] + '</h4>'}${labHTML(c, k)}</div>`).join('')}</div>`,
    )
    .join('');
}
function checks() {
  const tabs =
    B('panel:0', I('ListPlus', 19) + '开立检查', !tabTest ? 'sel' : '') +
    B(
      'panel:1',
      I('Files', 18) + '检查报告<small>' + ordered().length + '</small>',
      tabTest ? 'sel' : '',
    );
  const grid = `<div class="filters">${['全部', '检验', '影像', '功能'].map((v) => B('cat:' + v, v, cat === v ? 'picked' : '')).join('')}</div>
 <div class="testGrid">${c.tests
   .filter((k) => cat === '全部' || TESTS[k][1] === cat)
   .map((k) => {
     const [n, t, d, m, ic] = TESTS[k],
       active = s.cart.includes(k),
       done = ordered().includes(k);
     return B(
       'test:' + k,
       `<span class="qicon tone${t === '检验' ? 0 : t === '影像' ? 1 : 2}">${I(ic, 20)}</span><span><b>${n}</b><small>${d} · ${m}</small></span>${done ? '<small>报告</small>' : checkmark(active)}`,
       'test ' + (active ? 'picked' : '') + (done ? ' sent' : ''),
     );
   })
   .join(
     '',
   )}</div><div class="row between orderBottom"><span>${s.cart.length ? '已选 ' + s.cart.length + ' 项' : s.skip ? '已选择暂不开检查' : '按需选择，可多选'}</span>${!ordered().length ? B('skip', I(s.skip ? 'CircleCheck' : 'CircleSlash', 16) + '暂不开检查', s.skip ? 'teal' : 'subtle') : B('panel:1', '查看全部报告 ' + I('ArrowRight', 15), 'teal')}</div>`;
  return `<div class="inner"><div class="row between"><div class="tabs">${tabs}</div>${recordBtn()}</div>${!tabTest ? grid : ordered().length ? '<p class="soft">点击报告标题回放。时间已压缩，数值及参考范围均为模拟。</p>' + reports(c, s) : empty('Files', '暂无检查报告', B('panel:0', '选择检查项目', 'outline'))}</div>`;
}
const checkmark = (active) =>
  '<span class="tick ' + (active ? 'checked' : '') + '">' + (active ? I('Check', 14) : '') + '</span>';
function shuffled(arr, seed) {
  let a = arr.slice();
  for (let j = a.length - 1; j > 0; j--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    let r = seed % (j + 1);
    [a[j], a[r]] = [a[r], a[j]];
  }
  return a;
}
const option = (a, x, ch) =>
  B(a, '<span class="radio"></span><span>' + x + '</span>', 'option ' + (ch ? 'picked' : ''));
function titleLine(t, icon) {
  return `<div class="row between"><h2>${I(icon, 21)}${t}</h2>${recordBtn()}</div>`;
}
function diagnosis() {
  const all = [...s.actions, ...ordered()];
  return `<div class="inner">${titleLine('选择首要诊断', 'ClipboardCheck')}<p class="soft">根据目前的病史、体征及检查，选择最可能的诊断。</p><div class="options">${shuffled(
    c.options,
    311 + c.id * 154 + (s.seed || 0),
  )
    .map((d) => option('dx:' + c.options.indexOf(d), d, s.dx === d))
    .join(
      '',
    )}</div><div class="row between subhead"><b>引用诊断依据</b><small>最多 3 项 · 已选 ${s.evidence.length}</small></div><div class="evidence">${
    all
      .map((k) => {
        let a = k.length === 2,
          b = s.evidence.includes(k),
          title = a ? c[k[0]][+k[1]][0] : TESTS[k][0];
        return B(
          'evidence:' + k,
          checkmark(b) + title,
          b ? 'picked' : '',
          a ? c[k[0]][+k[1]][2] : summary(c, k),
        );
      })
      .join('') || B('step:0', '回到问诊采集线索', 'outline')
  }</div><p class="soft">可在病历夹中查看完整内容。</p></div>`;
}

function rxList(s, editing = false) {
  return s.rx
    .map((v, i) => {
      const [k] = decodeRx(v);
      return `<div class="rxItem"><div><b>${DRUG[k][0]} <small>${DRUG[k][2]} mg</small></b><p>${sig(v, false)} · 共 ${doseCount(v)}</p></div>${editing ? B('editRx:' + i, I('Pencil', 16), 'subtle', '修改用药') + B('delRx:' + i, I('Trash2', 16), 'subtle', '移除用药') : ''}</div>`;
    })
    .join('');
}
function doseCount(v) {
  const [k, m, f, d] = decodeRx(v);
  return (m * f * d) / DRUG[k][2] + (DRUG[k][0].endsWith('片') ? ' 片' : ' 粒');
}
function rxPage() {
  return `<div class="inner">${titleLine('处方与处置', 'Pill')}<div class="strip">${I('ClipboardCheck', 17)}拟诊　<b>${s.dx}</b>${B('step:2', '修改', 'teal')}</div>
 <div class="safeLine ${!s.actions.includes('q5') || c.allergy ? 'caution' : ''}">${I('ShieldCheck', 17)}${s.actions.includes('q5') ? c.q[5][2] : B('allergy', '尚未询问用药与过敏史，点击补问 ' + I('ArrowRight', 15))}</div>
 <div class="row between subhead"><b>门诊处方 <small>模拟</small></b>${B('addRx', I('Plus', 16) + '添加药品', 'outline green')}</div>${rxList(s, true)}
 ${!s.rx.length ? B('noRx', checkmark(s.noRx) + '本次不开门诊药', 'noDrug ' + (s.noRx ? 'picked' : '')) : ''}
 <div class="subhead"><b>患者去向</b></div><div class="choices">${place.map((d, i) => option('dest:' + i, d, s.dest === i)).join('')}</div>
 <div class="subhead"><b>关键交代</b>　<small>选择最符合本例的一项</small></div><div class="advice">${shuffled(
   c.advice,
   1379 + c.id * 173 + (s.seed || 0),
 )
   .map((d) => option('adv:' + c.advice.indexOf(d), d, s.advice === d))
   .join('')}</div></div>`;
}
function actions() {
  let step = s.step,
    act = step === 1 && s.cart.length ? 'order' : step === 3 ? 'review' : 'next',
    label =
      act === 'order'
        ? '核对开单（' + s.cart.length + '）'
        : step === 3
          ? '核对并提交'
          : '下一步　' + titles[step + 1];
  return `<div class="actions">${step ? B('step:' + (step - 1), I('ArrowLeft', 17) + '上一步', 'subtle prev') : ''}${B('transfer', I(s.transfer ? 'CircleCheck' : 'Ambulance', 18) + (s.transfer ? '已启动转运' : '急诊转运'), s.transfer ? 'dispatched' : 'urgent', s.transfer ? '已启动转运' : '急诊转运')}${B(act, label + I('ArrowRight', 18), 'primary next')}</div>`;
}
function clinic() {
  return (
    mainTitle() +
    `<div class="clinic"><aside class="card patient"><div id="stage">${stage()}</div>${vitals()}</aside><article class="card workspace">${steps()}<section class="bodypanel">${[historyTake, checks, diagnosis, rxPage][s.step]()}</section>${actions()}</article></div>`
  );
}
const empty = (ic, txt, btn = '') => `<div class="empty">${I(ic, 36)}<h3>${txt}</h3>${btn}</div>`;
const doneId = (id) => db.records.some((r) => r.state.id === id);
const started = (id) => {
  let d = db.drafts[id];
  return !!(d && (d.actions.length || d.far || d.transfer || d.orders.length));
};
function bank() {
  return `<div class="title"><div class="titleL"><h1>病例库</h1><span class="dept">${new Set(db.records.map((r) => r.state.id)).size} / ${CASES.length} 已完成</span></div>${B('random', I('Shuffle', 17) + '随机接诊', 'primary')}</div>
 <div class="searchline"><label class="search">${I('Search', 18)}<input id="find" maxlength="60" placeholder="搜索主诉、科室或病例编号" autocomplete="off"></label>${select(
   'filter',
   ['全部', ...new Set(CASES.map((a) => a.dept))].map((a) => [a, a === '全部' ? '全部科室' : a]),
   filter,
 )}${select(
   'tag',
   ['全部', ...level, '未完成', '进行中', '已完成'].map((a) => [a, a === '全部' ? '全部病例' : a]),
   tag,
 )}</div><div id="bankCards" class="bankCards">${cards()}</div>`;
}
function group() {
  return CASES.filter(
    (a) =>
      (filter === '全部' || a.dept === filter) &&
      (tag === '全部' ||
        level[a.level] === tag ||
        (tag === '已完成' && doneId(a.id)) ||
        (tag === '未完成' && !doneId(a.id)) ||
        (tag === '进行中' && started(a.id))) &&
      (a.title + a.dept + pad(a.id + 1) + a.name + a.quote).includes(query.trim()),
  );
}
function cards() {
  let all = group();
  return (
    all
      .map((a) =>
        B(
          'open:' + a.id,
          `<div class="bankimg"><img src="${ART[0][a.id]}" alt=""><span>病例 ${pad(a.id + 1)}</span></div><div class="bankInfo"><div class="row between"><small>${a.dept} · ${a.sex} ${a.age} 岁</small>${levelBadge(a.level)}</div><h3>${a.title}</h3><div class="row between"><span>${started(a.id) ? '继续接诊' : doneId(a.id) ? '再次训练' : '开始接诊'} ${I('ArrowUpRight', 16)}</span>${doneId(a.id) ? '<small>已完成 ' + I('CircleCheck', 14) + '</small>' : ''}</div></div>`,
          'casecard card',
        ),
      )
      .join('') || empty('SearchX', '暂无匹配病例', B('resetFilters', '清除筛选', 'outline'))
  );
}
function historyPage() {
  const r = db.records,
    n = r.length,
    ids = new Set(r.map((o) => o.state.id)),
    stats = [
      ['ClipboardCheck', '累计训练', n, '次'],
      ['LibraryBig', '已练病例', ids.size, '/ ' + CASES.length],
      ['Target', '诊断正确率', n ? Math.round((100 * r.filter((o) => o.correct).length) / n) : '—', '%'],
      [
        'ChartNoAxesCombined',
        '平均得分',
        n ? Math.round(r.reduce((a, o) => a + o.score, 0) / n) : '—',
        '分',
      ],
    ];
  return `<div class="title"><h1>训练记录</h1>${B('view:bank', '前往病例库' + I('ArrowRight', 16), 'outline')}</div><div class="stats">${stats.map(([ic, t, num, u], i) => `<div class="card"><span class="qicon tone${i}">${I(ic, 23)}</span><small>${t}</small><b>${num}<small> ${u}</small></b></div>`).join('')}</div>
 <article class="card history">${
   n
     ? `<div class="row between"><h2>历次接诊</h2>${B('clear', '清空记录', 'subtle')}</div>${r
         .map(({ state: z, correct, score, at }, i) => {
           let a = CASES[z.id];
           return `<div class="record"><img src="${ART[0][a.id]}" alt=""><div class="rname"><b>${a.title}</b><small>${new Date(at).toLocaleString('zh-CN', { hour12: false })} · ${clock(z.sec)}</small></div><span class="${correct ? 'teal' : 'red'}">${correct ? '诊断正确' : '诊断有误'}</span><strong>${score} <small>分</small></strong>${B('result:' + i, '复盘 ' + I('ChevronRight', 16), 'outline')}</div>`;
         })
         .join('')}`
     : empty(
         'NotebookPen',
         '完成一次接诊后，来这里查看成绩和复盘',
         B('view:case', '进入模拟诊室', 'primary'),
       )
 }</article>`;
}
function references(a) {
  return (
    '<div class="refs">' +
    a.refs
      .map(
        (k) =>
          `<a href="${REFS[k][1]}" rel="noreferrer noopener" target="_blank">${REFS[k][0]} ${I('ExternalLink', 13)}</a>`,
      )
      .join('') +
    '</div>'
  );
}
function resultPage() {
  let r = lastRecord || db.records[0],
    z = r.state,
    a = CASES[z.id],
    g = scoring(a, z),
    t = z.orders.flatMap((o) => o.items),
    actual = z.rx.length ? z.rx.map((v) => sig(v)).join('。') : '未开门诊药';
  let guide = a.plans.length
    ? (a.allowNone ? '可不开药，或按需选用下列方案之一。' : '本题接受以下基础方案之一。') +
      (a.extra ? '可根据症状另配一种短期镇痛药。' : '')
    : '本题不需要门诊带回处方。';
  return `<div class="title"><div class="titleL"><span class="caseNum">病例 ${pad(a.id + 1)}</span><h1>训练复盘</h1><span class="dept">${a.title}</span></div>${B('view:history', I('History', 16) + '训练记录', 'outline')}</div>
 <div class="feedback"><div class="card scoreBox"><div class="scoreTop"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="53"/><circle cx="60" cy="60" r="53" class="scoreRing" pathLength="100" style="--end:${100 - g.score}"/></svg><b>${g.score}</b><small>综合得分</small></div><div><h2 class="${g.correct ? 'teal' : 'red'}">${I(g.correct ? 'CircleCheck' : 'CircleAlert', 23)}${g.correct ? '诊断正确' : '诊断有误'}</h2><p>接诊用时　${clock(z.sec)}</p><small>${a.name} · ${a.sex} · ${a.age} 岁</small></div></div>
 ${g.safety ? '<div class="alert">安全提醒 · ' + g.safety + '。原始分 ' + g.total + '，本次总分上限为 59 分。</div>' : ''}
 ${g.details.map(([k, u, max, txt]) => `<div class="breakdown"><div class="row between"><b>${k}</b><strong>${u} <small>/ ${max}</small></strong></div><div class="scale"><span style="width:${(100 * u) / max}%"></span></div><p>${txt}</p></div>`).join('')}
 <div class="footDemo">${B('demo:' + a.id, I('CirclePlay', 19) + '观看本例跟诊示范', 'teal')}</div><div class="row end">${B('retry:' + a.id, I('RotateCcw', 16) + '重练本例', 'outline')}${B('more:' + a.id, '下一病例' + I('ArrowRight', 16), 'primary')}</div></div>
 <article class="card analysis"><h2>${I('ClipboardCheck', 20)}诊断与处置对照</h2>
 <div class="compare"><small>你的诊断</small><b>${z.dx}</b><small>参考诊断</small><b class="teal">${a.answer}</b></div>
 <h3>鉴别要点</h3><p>${a.reason}</p>
 <h3>辅助检查</h3><p class="userLine">${t.length ? t.map((k) => TESTS[k][0]).join('、') : '未开辅助检查'}</p><p>${a.checks}</p>
 <h3>你的处置</h3><p class="userLine">${actual}<br>${place[z.dest]} · ${z.advice}</p>
 <h3>参考处置 · ${a.urgent || '门诊随访'}</h3><p>${a.care}</p><p>${a.advice[0]}。</p><div class="guide">${guide}${a.plans.map((v) => '<p>' + sig(v) + '</p>').join('')}</div>
 <details><summary>回看本次病历与报告</summary>${notesHTML(a, z)}</details><h3>学习依据</h3>${references(a)}
 <p class="tiny">病例为虚构成人。评分依据预设情境及有限方案，复评时间和部分疗程是教学设定，未覆盖全部合理方案。实际诊疗需参考本地指南、药品说明书和完整临床评估。</p></article></div>`;
}
function render(top = false) {
  document.documentElement.classList.toggle('still', !db.motion);
  root.innerHTML =
    header() +
    '<main class="wrap">' +
    { case: clinic, bank, history: historyPage, result: resultPage }[view]() +
    '</main><footer>' +
    I('ShieldCheck', 15) +
    '仅供临床模拟训练，病例及单据均为虚构，不用于实际诊疗。<span>·</span>' +
    (saved ? '记录保存在本机浏览器' : '浏览器未允许存储，仅限本次会话') +
    '</footer>';
  if (view === 'bank') by('find').value = query;
  if (top) window.scrollTo(0, 0);
}
function show(title, body, buttons = '', kind = '', mode = '') {
  dialogMode = mode;
  modal.className = kind;
  modal.innerHTML = `<div class="modalTitle"><h2 id="dialogTitle">${title}</h2>${busy ? '' : B('close', I('X', 20), 'subtle', '关闭')}</div><div class="modalBody">${body}</div>${buttons ? '<div class="modalFoot">' + buttons + '</div>' : ''}`;
  if (!modal.open) modal.showModal();
  modal.querySelector('.modalBody').scrollTop = 0;
}
const cancel = B('close', '取消', 'outline');
function close() {
  if (busy) return;
  clearInterval(showTimer);
  demo = null;
  modal.close();
  modal.innerHTML = '';
  dialogMode = '';
}
modal.addEventListener('cancel', (e) => {
  e.preventDefault();
  close();
});
function notesHTML(a, z) {
  return `<div class="noteHeader"><b>${a.name}　${a.sex} · ${a.age} 岁 · ${a.kg} kg</b><p>主诉　${a.title}</p><small>体温 ${a.v[0]} °C　心率 ${a.v[1]} 次/分　血压 ${a.v[2]} mmHg　呼吸 ${a.v[3]} 次/分　血氧 ${a.v[4]}%　疼痛 ${a.v[5]}/10</small></div>${[
    'q',
    'e',
  ]
    .map(
      (t, i) =>
        '<h3>' +
        ['病史采集', '体格检查'][i] +
        '</h3>' +
        (z.actions
          .filter((k) => k[0] === t)
          .map((k) => {
            let row = a[t][+k[1]];
            return '<div class="noteRow"><b>' + row[0] + '</b><span>' + row[2] + '</span></div>';
          })
          .join('') || '<p>暂无记录</p>'),
    )
    .join(
      '',
    )}<h3>检查报告</h3>${reports(a, z, false) || '<p>未开立检查</p>'}${z.evidence.length ? '<h3>已引用依据</h3><p>' + z.evidence.map((k) => (k.length === 2 ? a[k[0]][+k[1]][0] : TESTS[k][0])).join('、') + '</p>' : ''}${z.transfer ? '<p>已启动模拟急诊转运</p>' : ''}`;
}
function help() {
  show(
    '使用指南',
    `<div class="info"><p>在 ${CASES.length} 个虚构成人病例中完成一次门诊接诊。点击计时器旁的播放按钮，可观看当前病例的完整跟诊示范。所有操作都在本机模拟，不能接入医院系统、开出真实处方或代替临床判断。</p>
${['选择病史问题，再切换到体格检查。病历夹会保留回答和查体结果。若需紧急处置，可随时启动模拟转运，后续检查计作院内评估。', '勾选项目并核对申请单，观看采集、分析与报告演示。也可以选择暂不开检查。报告时间已压缩，图形用于示意，读片以文字报告为准。', '选择一个首要诊断，引用最多三项已采集的依据。可以随时返回前面的步骤补问、查体或加开检查。', '按需添加口服药物并选择用量、频次和天数，或明确不开门诊药。选择去向和交代后核对提交。急救用药不在本训练范围内。', '满分 100。关键问诊和查体各 10，检查取舍 15，首诊 25，依据 5，处方 20，去向 10，交代 5。过度检查扣分，漏转急症、转运延误等安全问题最高 59 分。'].map((v, i) => '<h3>' + (i + 1) + '　' + titles[i] + '</h3><p>' + v + '</p>').join('')}
 <p class="tiny">本工具基于固定情境与预设评分规则。参考来源见各例复盘，主要使用 NICE、CDC、NHS 等公开资料。示例不代表所在地区临床标准，药物核对仅覆盖少量预设风险。</p>
 <h3>素材与本地数据</h3><p>患者为虚构人物。角色插画由 AI 生成，图示只用于讲解。训练记录保存在当前浏览器中，不要输入真实患者的个人资料。</p></div>`,
    B('close', '知道了', 'primary'),
  );
}

function issue() {
  if (!s.cart.length) return;
  show(
    '核对检查申请单',
    `<div class="strip"><b>${c.name}</b>${c.sex} · ${c.age} 岁　${c.title}</div>
 <table><thead><tr><th>检查项目</th><th>标本 / 执行</th><th>模拟耗时</th></tr></thead><tbody>${s.cart.map((k) => `<tr><td>${TESTS[k][0]}</td><td>${TESTS[k][2]}</td><td>${TESTS[k][3]}</td></tr>`).join('')}</tbody></table>
 <div class="formRow"><label>检查目的${select('purpose', ['明确病因', '评估严重程度', '排除急症', '用药前评估'], '明确病因')}</label><label>优先级${select('priority', ['常规', '加急'], s.transfer ? '加急' : '常规')}</label></div>
 <p class="tiny">仅为模拟申请，出报告时间会压缩。${s.transfer ? '已启动急诊转运，新增检查按院内流程模拟。' : '如怀疑急症，应先启动转运，避免等待报告延误处置。'}</p>`,
    cancel + B('issue', '确认开单 ' + I('ArrowRight', 16), 'primary'),
  );
}
function processOrder() {
  const items = [...s.cart],
    o = {
      items,
      purpose: by('purpose').value,
      priority: by('priority').value,
      transfer: s.transfer,
      code: 'SIM-' + pad(c.id + 1) + '-' + pad(s.orders.length + 1),
    };
  s.orders.push(o);
  s.skip = false;
  s.cart = [];
  tabTest = 1;
  s.resultKey = items[0];
  save();
  busy = true;
  const drawOrder = (index = 0) => {
    const t = items[index % items.length];
    show(
      '模拟检查进行中',
      animPanel(
        index === 2 ? 'dx' : testAnim(t),
        index === 2 ? '报告已生成' : TESTS[t][0],
        ['登记与采集', '分析与审核', '归入病历夹'][index],
      ) +
        '<div class="timeline">' +
        ['采集', '分析', '报告']
          .map(
            (v, j) =>
              '<span class="' +
              (j <= index ? 'teal' : '') +
              '">' +
              I(j <= index ? 'CircleCheck' : 'Circle', 17) +
              v +
              '</span>',
          )
          .join('') +
        '</div>',
      B('finishOrder', '查看报告', 'outline'),
      'narrow',
      'ordering',
    );
    clearTimeout(orderTimer);
    orderTimer = setTimeout(
      () => (index === 2 ? finishOrder() : drawOrder(index + 1)),
      db.motion ? 700 : 85,
    );
  };
  drawOrder();
}
function finishOrder() {
  clearTimeout(orderTimer);
  busy = false;
  close();
  render();
  document.querySelector('.bodypanel').scrollIntoView({ block: 'nearest' });
}
function editRx(i = -1) {
  if (!s.actions.includes('q5')) {
    show(
      '先核对用药史',
      '<p>尚未采集用药与过敏史。先向患者补问，避免漏掉已知风险。</p>',
      cancel + B('allergy', '补问患者', 'primary'),
      'narrow',
    );
    return;
  }
  if (i === -1 && s.rx.length >= 3) {
    toast('本题处方最多列入 3 种药物');
    return;
  }
  let [k, m, f, d] = i < 0 ? [] : decodeRx(s.rx[i]);
  form = { i, k, m, f, d };
  rxForm();
}
function rxForm() {
  let { k, m, f, d, i } = form,
    drug = DRUG[k],
    all = Object.entries(DRUG).map(([v, row]) => [v, row[0] + '　' + row[2] + ' mg · ' + row[1]]);
  let conflict = drug && drug[6] === c.allergy;
  show(
    (i < 0 ? '添加' : '编辑') + '模拟处方药品',
    `<div class="safeLine">${I('ShieldCheck', 18)}${c.q[5][2]}</div><label>药品名称与规格${select('drug', all, k, '选择药品')}</label><div id="fields">${
      drug
        ? `<div class="formRow"><label>单次剂量${select(
            'dose',
            drug[3].map((v) => [v, v + ' mg']),
            m,
            '选择剂量',
          )}</label><label>给药途径<input value="口服　PO" readonly></label></div><div class="formRow"><label>${asNeeded(k) ? '按需使用上限' : '给药频次'}${select(
            'freq',
            drug[4].map((v) => [
              v,
              asNeeded(k)
                ? '每天最多 ' + v + ' 次'
                : v === 1
                  ? '每日 1 次'
                  : '每 ' + 24 / v + ' 小时 1 次',
            ]),
            f,
            '选择频次',
          )}</label><label>处方天数${select(
            'days',
            drug[5].map((v) => [v, v + ' 天']),
            d,
            '选择天数',
          )}</label></div><div class="strip">发药总量<b id="qty">—</b></div><p class="tiny">${drug[7]}</p>${conflict ? '<div class="alert">已知过敏冲突。请返回药品列表更换药物。</div>' : ''}`
        : '<p class="soft">训练药品目录为有限选项，仅支持口服模拟处方。</p>'
    }</div><div id="rxError" role="alert" class="red"></div>`,
    cancel + B('putRx', '保存到模拟处方', 'primary'),
    'narrow',
    'form',
  );
  if (drug) updateQty();
}
function rxRead() {
  return [by('drug').value, by('dose')?.value, by('freq')?.value, by('days')?.value];
}
function updateQty() {
  let a = rxRead();
  by('qty').textContent = a.every(Boolean) ? doseCount(a.join(':')) : '—';
}
function putRx() {
  let a = rxRead(),
    k = a[0],
    d = DRUG[k],
    others = s.rx.filter((v, i) => i !== form.i).map((v) => decodeRx(v)[0]),
    err = (msg) => (by('rxError').textContent = msg);
  if (!a.every(Boolean)) return err('请完整选择药品、剂量、频次和天数。');
  if (c.allergy === d[6]) return err('已知过敏冲突，不能保存。');
  if (others.includes(k)) return err('已有同一种药品，请编辑原药品。');
  if (others.some((x) => DRUG[x][1] === d[1])) return err('本练习不支持同类药物联用，请复核原方案。');
  if (form.i < 0) s.rx.push(a.join(':'));
  else s.rx[form.i] = a.join(':');
  s.noRx = false;
  close();
  save();
  render();
}
function review() {
  if (!s.noRx && !s.rx.length) return toast('请添加药品，或明确选择本次不开门诊药');
  if (s.dest < 0) return toast('请选择患者去向');
  if (!s.advice) return toast('请选择关键交代');
  show(
    '核对本次诊疗',
    `<div class="strip"><b>${c.name} · ${c.age} 岁</b>${s.dx}</div><h3>辅助检查</h3><p>${
      ordered()
        .map((k) => TESTS[k][0])
        .join('、') || '未开检查'
    }</p><h3>模拟门诊处方</h3>${rxList(s) || '<p>本次不开门诊药</p>'}<h3>去向与交代</h3><p>${place[s.dest]} · ${s.advice}</p><p class="tiny">提交后将锁定本次作答并显示参考答案。模拟处方无临床效力。</p>`,
    B('close', '返回修改', 'outline') + B('submit', '结束接诊并评分 ' + I('Check', 16), 'primary'),
  );
}
function submit() {
  let g = scoring(c, s);
  db.records.unshift({
    state: JSON.parse(JSON.stringify(s)),
    score: g.score,
    correct: g.correct,
    at: Date.now(),
  });
  db.records = db.records.slice(0, 300);
  db.drafts[c.id] = fresh(c.id);
  s = db.drafts[c.id];
  save();
  close();
  lastRecord = null;
  view = 'result';
  render(true);
}
function ask(k) {
  s.tab = k[0] === 'e' ? 1 : 0;
  s.current = k;
  if (!s.actions.includes(k)) s.actions.push(k);
  save();
  render();
  if (!db.motion) return;
  const el = document.querySelector('.caption'),
    txt = el.textContent;
  if (k[0] === 'q') {
    let start = performance.now();
    function type(now) {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - start) / Math.min(1300, txt.length * 33));
      el.textContent = txt.slice(0, Math.floor(txt.length * p));
      if (p < 1) requestAnimationFrame(type);
    }
    requestAnimationFrame(type);
  }
}
function go(i) {
  if (i === 4) return toast('核对并提交处置后查看复盘');
  if (i > s.step && s.step === 0 && s.actions.length === 0 && !s.transfer)
    return toast('先选择一个问诊或查体项目');
  if (i >= 2 && s.cart.length) return toast('还有未开出的检查，请先核对开单或取消勾选');
  if (i >= 2 && !s.skip && !ordered().length) return toast('请先开立检查或选择“暂不开检查”');
  if (i === 3 && !s.dx) return toast('请先选择一个首要诊断');
  s.step = i;
  s.far = Math.max(s.far, i);
  if (i === 1) tabTest = ordered().length && !s.cart.length ? 1 : 0;
  save();
  render(true);
}
function openCase(id, reset = false) {
  if (reset && started(id)) {
    show(
      '重新训练本例？',
      '<p>这会替换该病例尚未完成的进度。已提交的历史记录会保留。</p>',
      cancel + B('replace:' + id, '重新训练', 'primary'),
      'narrow',
    );
    return;
  }
  if (reset) db.drafts[id] = fresh(id);
  choose(id);
  save();
  render(true);
}
function prefs() {
  show(
    '训练偏好',
    `<div class="noteHeader"><b>训练医师 · 本机</b><p>记录只保存在当前浏览器中，最多保留最近 300 次。移动文件、更换浏览器或清除站点数据可能无法找回。</p></div><div class="row between setting"><span>演示动画</span>${B('motion', I(db.motion ? 'ToggleRight' : 'ToggleLeft', 30) + (db.motion ? '已开启' : '已关闭'), 'teal')}</div>${B('restart', '重新开始当前病例', 'outline')}`,
    B('close', '完成', 'primary'),
    'narrow',
    'prefs',
  );
}
// data-a 使用“操作名:参数”的形式，所有页面共用同一个事件入口。
function perform(cmd) {
  const [a, x] = cmd.split(':'),
    i = Number(x);
  if (busy && a !== 'finishOrder') return;
  toastEl.classList.remove('on');
  if (a === 'demo' || a.endsWith('Demo') || a === 'seek') return demoAct(a, i);
  switch (a) {
    case 'view':
      view = x;
      lastRecord = null;
      if (view === 'bank') {
        filter = tag = '全部';
        query = '';
      }
      save();
      render(true);
      return;
    case 'open':
      openCase(i);
      return;
    case 'retry':
      openCase(i, true);
      return;
    case 'replace':
      close();
      db.drafts[i] = fresh(i);
      openCase(i);
      return;
    case 'more': {
      let ids = CASES.map((_, j) => (i + j + 1) % CASES.length);
      openCase(ids.find((k) => !doneId(k)) ?? ids[0]);
      return;
    }
    case 'result':
      lastRecord = db.records[i];
      view = 'result';
      render(true);
      return;
    case 'resetFilters':
      filter = tag = '全部';
      query = '';
      render();
      return;
    case 'random': {
      let arr = group().filter((a) => a.id !== db.current);
      if (!arr.length) arr = group();
      if (!arr.length) return toast('当前筛选条件下没有病例');
      openCase(arr[Math.floor(Math.random() * arr.length)].id);
      return;
    }
    case 'clear':
      show(
        '清空训练记录？',
        '<p>这会删除本浏览器内所有已完成的训练结果，无法撤销。未完成的接诊会保留。</p>',
        cancel + B('delete', '确认清空', 'danger'),
        'narrow',
      );
      return;
    case 'delete':
      db.records = [];
      close();
      break;
    case 'help':
      help();
      return;
    case 'close':
      close();
      return;
    case 'pause':
      show(
        '训练已暂停',
        '<div class="paused">' +
          I('Timer', 32) +
          '<strong>' +
          clock(s.sec) +
          '</strong><p>' +
          c.title +
          '</p></div>',
        B('close', '继续接诊 ' + I('Play', 16), 'primary'),
        'narrow',
        'pause',
      );
      save();
      return;
    case 'prefs':
      prefs();
      return;
    case 'motion':
      db.motion = !db.motion;
      save();
      render();
      prefs();
      return;
    case 'restart':
      close();
      openCase(c.id, true);
      return;
    case 'notes':
      show('病历夹', notesHTML(c, s), B('close', '返回接诊', 'primary'));
      return;
    case 'again':
      if (modal.open) {
        modal.querySelector('.modalBody').innerHTML = stage();
        return;
      }
      if (s.current && s.step === 0) ask(s.current);
      else {
        by('stage').innerHTML = stage();
        if (db.motion) by('stage').animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 450 });
      }
      return;
    case 'enlarge':
      show('场景回放', stage(), B('close', '返回接诊', 'primary'), 'wide');
      return;
    case 'step':
      go(i);
      return;
    case 'next':
      go(s.step + 1);
      return;
    case 'ask':
      ask(x);
      return;
    case 'tab':
      s.tab = i;
      s.current = '';
      break;
    case 'panel':
      tabTest = i;
      break;
    case 'cat':
      cat = x;
      break;
    case 'test':
      if (ordered().includes(x)) {
        s.resultKey = x;
        tabTest = 1;
      } else {
        if (s.cart.includes(x)) s.cart = s.cart.filter((k) => k !== x);
        else {
          s.cart.push(x);
          s.skip = false;
        }
      }
      break;
    case 'skip':
      s.cart = [];
      s.skip = !s.skip;
      break;
    case 'order':
      issue();
      return;
    case 'issue':
      processOrder();
      return;
    case 'finishOrder':
      finishOrder();
      return;
    case 'preview':
      s.resultKey = x;
      show(
        TESTS[x][0],
        animPanel(testAnim(x), TESTS[x][2], '动态示意 · 不作为实际影像或波形判读') + labHTML(c, x),
        B('close', '返回报告', 'primary'),
      );
      render();
      return;
    case 'dx':
      s.dx = c.options[i];
      break;
    case 'evidence':
      if (s.evidence.includes(x)) s.evidence = s.evidence.filter((k) => k !== x);
      else if (s.evidence.length < 3) s.evidence.push(x);
      else return toast('最多引用 3 项，可先取消一项');
      break;
    case 'dest':
      if (s.transfer && i !== 2) return toast('本次已启动转运，无法改为常规门诊');
      s.dest = i;
      break;
    case 'adv':
      s.advice = c.advice[i];
      break;
    case 'noRx':
      s.noRx = !s.noRx;
      break;
    case 'addRx':
      editRx();
      return;
    case 'editRx':
      editRx(i);
      return;
    case 'delRx':
      s.rx.splice(i, 1);
      break;
    case 'putRx':
      putRx();
      return;
    case 'allergy':
      close();
      if (!s.actions.includes('q5')) s.actions.push('q5');
      s.current = 'q5';
      s.tab = 0;
      save();
      render();
      show(
        '用药与过敏史',
        '<img class="answerImg" src="' + ART[1][c.id] + '" alt="患者回答"><p>' + c.q[5][2] + '</p>',
        B('close', '已核对', 'primary'),
        'narrow',
      );
      return;
    case 'transfer':
      if (s.transfer) return toast('已启动模拟急诊转运，继续完成交接评估');
      show(
        '启动模拟急诊转运？',
        '<p>这将把患者去向锁定为立即急诊转运。你可以继续完善诊断和交接，后续新开检查将按转运后院内评估模拟。</p><p class="tiny">本操作仅用于训练，不会联系真实急救服务。</p>',
        cancel + B('transferOK', '确认启动', 'danger'),
        'narrow',
      );
      return;
    case 'transferOK':
      s.transfer = true;
      s.dest = 2;
      close();
      show(
        '转运已启动',
        animPanel('ambulance', '急诊交接', '模拟转运 · 请继续完成评估和提交'),
        B('close', '继续交接', 'primary'),
        'narrow',
      );
      break;
    case 'review':
      review();
      return;
    case 'submit':
      submit();
      return;
    default:
      return;
  }
  save();
  render();
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-a]');
  if (t) {
    const keyboard = e.detail === 0;
    let act = t.dataset.a;
    perform(act);
    if (keyboard && !modal.open)
      root.querySelector('[data-a="' + act + '"]')?.focus({ preventScroll: true });
  }
});
document.addEventListener('change', (e) => {
  const { id, value } = e.target;
  if (id === 'filter' || id === 'tag') {
    if (id === 'filter') filter = value;
    else tag = value;
    by('bankCards').innerHTML = cards();
  }
  if (id === 'drug') {
    form = { i: form.i, k: value };
    rxForm();
  }
  if (['dose', 'freq', 'days'].includes(id)) updateQty();
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'find') {
    query = e.target.value;
    by('bankCards').innerHTML = cards();
  }
});
setInterval(() => {
  if (
    view === 'case' &&
    !document.hidden &&
    !['pause', 'prefs', 'lesson', 'lessonGate'].includes(dialogMode)
  ) {
    s.sec++;
    if (by('clock')) by('clock').textContent = clock(s.sec);
    if (s.sec % 10 === 0) save();
  }
}, 1000);
window.addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
});
save();
render();
