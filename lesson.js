'use strict';

// 各帧按阶段、标题、说明、图形、叠加文字、标签排列。
function testAnim(k) {
  return (
    {
      cxr: 'lungs',
      brainct: 'brain',
      mri: 'brain',
      ecg: 'heart',
      lumbar: 'spine',
      lfx: 'spine',
      kus: 'renal',
      eye: 'eye',
      slit: 'eye',
      stain: 'eye',
      abdct: 'abd',
      aus: 'abd',
      bladder: 'abd',
      sinus: 'face',
      cta: 'brain',
      scope: 'abd',
      audi: 'face',
    }[k] || 'lab'
  );
}
function lesson(a) {
  const qs = a.key.filter((k) => k[0] === 'q' && k !== 'q5').map((k) => a.q[+k[1]]);
  const es = a.key.filter((k) => k[0] === 'e').map((k) => a.e[+k[1]]);
  const test = a.demoTest;
  let f = [
    ['初诊', '患者主诉', a.quote, 'idle', a.name + ' · ' + a.sex + ' · ' + a.age + ' 岁', a.title],
  ];
  if (a.id === 6 || a.id === 9 || a.id === 12 || a.id === 16)
    f.push([
      '分诊',
      '立即启动模拟转运',
      a.advice[0] + '。下列环节模拟转运同时或到院后的评估。',
      'ambulance',
      a.urgent,
      '识别危险信号',
    ]);
  for (let [q, ask, reply] of qs) f.push(['病史采集', ask, reply, 'talk', a.name + ' · 回答', q]);
  for (let [name, how, res, art] of es) f.push(['体格检查', name, res, art, how, '查体示意']);
  if (a.id === 4)
    f.push([
      '转运交接',
      '启动急诊转运',
      a.advice[0] + '。后续流程模拟院内检查。',
      'ambulance',
      a.urgent,
      '紧急处置',
    ]);
  if (test) {
    let row = TESTS[test];
    f.push(
      ['开立检查', row[0], a.checks, 'dx', row[2] + ' · ' + row[3], '模拟申请单'],
      ['检查报告', row[0], summary(a, test), testAnim(test), row[2] + ' · ' + row[0], '报告示意'],
    );
  } else f.push(['检查决策', '本例暂不加开检查', a.checks, 'none', '根据查体与病史判断', '辅助检查']);
  f.push(['临床诊断', a.answer, a.reason, 'dx', '核对支持证据', '首要诊断']);
  if (a.plans.length)
    f.push(['处方前核对', a.q[5][1], a.q[5][2], 'talk', a.name + ' · 回答', '用药与过敏']);
  f.push([
    '处方处置',
    a.plans.length ? DRUG[decodeRx(a.plans[0])[0]][0] : '本次不开门诊药',
    a.plans.length
      ? sig(a.plans[0]) + '。' + (a.allowNone ? '也可先行非药物处理。' : '本例示范其中一种参考方案。')
      : a.care,
    a.plans.length ? 'rx' : a.urgent ? 'ambulance' : 'none',
    a.urgent || '门诊随访',
    '模拟处置',
  ]);
  if (a.plans.length) f.push(['治疗依据', '为何这样处理', a.care, 'none', '核对治疗目标', '临床推理']);
  f.push([
    '交代与复盘',
    a.urgent || '门诊随访',
    a.advice[0] + '。',
    'idle',
    a.name + ' · ' + a.age + ' 岁',
    '关键交代',
  ]);
  return f;
}
