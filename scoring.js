'use strict';

// 仅比较训练选择和当前病例的预设答案，不改变接诊状态。
function scoring(c, s) {
  const tests = s.orders.flatMap((x) => x.items),
    keyQ = c.key.filter((x) => x[0] === 'q'),
    keyE = c.key.filter((x) => x[0] === 'e');
  const has = (k) => s.actions.includes(k),
    asked = keyQ.filter(has).length,
    exam = keyE.filter(has).length;
  const interview = Math.round((10 * asked) / keyQ.length) + Math.round((10 * exam) / keyE.length);
  const miss = c.key.filter((k) => !has(k)).map((k) => c[k[0]][+k[1]][0]);
  const extras = tests.filter((t) => !c.useful.includes(t)),
    missing = c.need.length && !c.need.some((t) => tests.includes(t)),
    late =
      c.urgent &&
      s.orders.some((o) => !o.transfer && o.items.some((t) => !(c.fast || '').split(' ').includes(t)));
  const bulk = !c.urgent && tests.filter((k) => c.useful.includes(k)).length > 3;
  const testpoints = late
    ? 0
    : Math.max(
        0,
        15 -
          (bulk ? 3 : 0) -
          (missing ? 12 : 0) -
          extras.length * 4 -
          (c.id === 2 && tests.includes('strep') && tests.includes('throat') ? 3 : 0),
      );
  const correct = c.answer === s.dx;
  const evid = s.evidence.filter(
    (t) =>
      (c.key.includes(t) && t !== 'q5') ||
      c.need.includes(t) ||
      ([
        'cxr',
        'abdct',
        'aus',
        'crp',
        'cbc',
        'ecg',
        'mri',
        'eye',
        'slit',
        'ige',
        'vzv',
        'lumbar',
        'bladder',
        'urine',
        'culture',
        'cta',
        'stain',
      ].includes(t) &&
        c.useful.includes(t)),
  ).length;
  const dx = correct ? 25 + Math.min(5, Math.round(evid * 2.5)) : 0;
  const wants = c.plans.length > 0 && !c.allowNone,
    none = s.noRx && !s.rx.length;
  const matched = s.rx.some((r) => c.plans.includes(r)),
    partial = s.rx.some((r) => c.plans.some((a) => a.split(':')[0] === r.split(':')[0]));
  const other = s.rx.filter(
    (r) =>
      !c.plans.includes(r) && !(c.extra === 'pain' && asNeeded(decodeRx(r)[0]) && decodeRx(r)[3] <= 3),
  );
  const allergy = s.rx.some((v) => DRUG[decodeRx(v)[0]][6] === c.allergy);
  let rx = none
    ? !wants
      ? 20
      : 0
    : matched
      ? Math.max(0, 20 - 10 * other.length)
      : partial
        ? Math.max(0, 9 - 6 * (other.length - 1))
        : 0;
  if (!none && !has('q5')) rx = Math.max(0, rx - 6);
  if (allergy) rx = 0;
  const dest = s.dest === (c.urgent ? 2 : 0),
    advice = s.advice === c.advice[0],
    dispatch = (dest ? 10 : 0) + (advice ? 5 : 0);
  const safety = allergy
    ? '存在已知过敏冲突'
    : c.urgent && !dest
      ? '漏转急症'
      : late
        ? '转运前等待非床旁检查'
        : c.urgent && !none
          ? '急症开具了门诊带回处方'
          : '';
  const total = interview + testpoints + dx + rx + dispatch;
  const explainRx = allergy
    ? '处方与已知药物过敏史冲突。'
    : none
      ? wants
        ? '未开立本题目标药物。'
        : '符合本例不带药离诊的目标。'
      : (matched
          ? '已选中参考方案。'
          : partial
            ? '药物方向吻合，需核对单次剂量、频次或疗程。'
            : '所选药物不符合本题的门诊处置目标。') +
        (matched && other.length ? '存在额外用药。' : '') +
        (!has('q5') ? '开药前未核对用药与过敏史。' : '');
  return {
    correct,
    safety,
    score: safety ? Math.min(total, 59) : total,
    total,
    details: [
      [
        '问诊查体',
        interview,
        20,
        miss.length ? '遗漏要点包括' + miss.join('、') + '。' : '关键病史和查体项目均已覆盖。',
      ],
      [
        '检查决策',
        testpoints,
        15,
        (bulk ? '同时选择了多项有条件适用的检查，需进一步聚焦。' : '') +
          (late ? '启动转运前等待了可能延误处置的检查。' : '') +
          (missing ? '缺少' + c.need.map((x) => TESTS[x][0]).join('或') + '。' : '') +
          (extras.length ? '本题低收益项目有' + extras.map((x) => TESTS[x][0]).join('、') + '。' : '') +
          (testpoints === 15 ? '检查取舍符合本题目标。' : '') +
          (c.id === 2 && tests.includes('strep') && tests.includes('throat')
            ? '本例快速抗原已阳性，重复送培养收益有限。'
            : ''),
      ],
      [
        '临床诊断',
        dx,
        30,
        correct
          ? '首选诊断正确。' + (evid >= 2 ? '已引用两项以上关键依据。' : '可从病历中再选取相关依据。')
          : '首选诊断与参考诊断不符。请结合下方鉴别要点复核。',
      ],
      ['处方用药', rx, 20, explainRx],
      [
        '去向与交代',
        dispatch,
        15,
        (dest ? '去向正确。' : '本题应选择' + place[c.urgent ? 2 : 0] + '。') +
          (advice ? '已交代关键事项。' : '需要补充针对本例的交代。'),
      ],
    ],
  };
}
