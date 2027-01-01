'use strict';

// 病例通过 refs 中的键引用复盘资料。
const REFS = {
  cap: ['NICE NG250 · 肺炎评估与治疗', 'https://www.nice.org.uk/guidance/NG250/chapter/recommendations'],
  uti: [
    'UKHSA · 尿路感染诊断',
    'https://www.gov.uk/government/publications/urinary-tract-infection-diagnosis/diagnosis-of-urinary-tract-infections-quick-reference-tools-for-primary-care',
  ],
  utiRx: [
    'NICE NG109 · 下尿路感染',
    'https://www.nice.org.uk/guidance/ng109/resources/urinary-tract-infection-lower-antimicrobial-prescribing-pdf-66141546350533#page=11',
  ],
  strep: [
    'CDC · 链球菌性咽炎',
    'https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html',
  ],
  mig: ['ICHD-3 · 无先兆偏头痛', 'https://ichd-3.org/1-migraine/1-1-migraine-without-aura/'],
  migraine: [
    'NICE CG150 · 头痛',
    'https://www.nice.org.uk/guidance/cg150/resources/headaches-in-over-12s-diagnosis-and-management-pdf-35109624582853',
  ],
  para: ['NHS · 对乙酰氨基酚', 'https://www.nhs.uk/medicines/paracetamol-for-adults/'],
  ibu: ['NHS · 布洛芬', 'https://www.nhs.uk/medicines/ibuprofen-for-adults/'],
  append: ['NHS · 阑尾炎', 'https://www.nhs.uk/conditions/appendicitis/'],
  acr: ['ACR · 右下腹痛影像评估', 'https://acsearch.acr.org/docs/69357/Narrative/'],
  bronch: [
    'CDC · 成人门诊抗菌药管理',
    'https://www.cdc.gov/antibiotic-use/hcp/clinical-care/adult-outpatient.html',
  ],
  cough: ['NICE NG120 · 急性咳嗽', 'https://www.nice.org.uk/guidance/ng120/chapter/recommendations'],
  acs: [
    'NICE CG95 · 急性胸痛',
    'https://www.nice.org.uk/guidance/cg95/resources/chest-pain-of-recent-onset-assessment-and-diagnosis-975751034821#page=9',
  ],
  gerd: ['NICE CG184 · 反流病', 'https://www.nice.org.uk/guidance/cg184/chapter/Recommendations'],
  ome: [
    'NICE CG184 · 抑酸剂量',
    'https://www.nice.org.uk/guidance/cg184/resources/gastrooesophageal-reflux-disease-and-dyspepsia-in-adults-investigation-and-management-pdf-35109812699845#page=27',
  ],
  bppv: [
    'AAO-HNS · 耳石症',
    'https://www.entnet.org/resource/aao-hnsf-updated-cpg-bppv-press-release-fact-sheet/',
  ],
  stroke: [
    'NICE NG127 · 眩晕与转诊',
    'https://www.nice.org.uk/guidance/ng127/chapter/recommendations-for-adults-aged-over-16',
  ],
  stroke2: ['NICE NG128 · 卒中处理', 'https://www.nice.org.uk/guidance/ng128/chapter/Recommendations'],
  rhinitis: ['NHS · 过敏性鼻炎', 'https://www.nhs.uk/conditions/allergic-rhinitis/'],
  cet: ['NHS · 西替利嗪', 'https://www.nhs.uk/medicines/cetirizine/'],
  cold: ['CDC · 普通感冒', 'https://www.cdc.gov/common-cold/treatment/index.html'],
  glaucoma: [
    'NEI · 闭角型青光眼',
    'https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/glaucoma/types-glaucoma',
  ],
  pink: ['CDC · 结膜炎', 'https://www.cdc.gov/conjunctivitis/treatment/index.html'],
  pink2: ['CDC · 接触防护', 'https://www.cdc.gov/conjunctivitis/prevention/index.html'],
  zoster: [
    'HSE · 带状疱疹治疗',
    'https://assets.hse.ie/media/documents/Shingles_treatment_guideline.pdf#page=2',
  ],
  zoster2: ['CDC · 带状疱疹表现', 'https://www.cdc.gov/shingles/hcp/clinical-signs/'],
  back: ['NICE NG59 · 腰痛', 'https://www.nice.org.uk/guidance/NG59/chapter/Recommendations'],
  cauda: [
    'NICE NG127 · 神经急症',
    'https://www.nice.org.uk/guidance/ng127/chapter/recommendations-for-adults-aged-over-16',
  ],
  cauda2: [
    'NHS · 马尾综合征',
    'https://www.somersetft.nhs.uk/trauma-and-orthopaedics/trauma-and-orthopaedics/spinal-surgery-service/cauda-equina-syndrome/',
  ],
  hives: ['NHS · 荨麻疹', 'https://www.nhs.uk/conditions/hives/'],
  hives2: ['DermNet · 急性荨麻疹', 'https://dermnetnz.org/topics/acute-urticaria'],
  capSigns: [
    'MSD · 肺炎体征',
    'https://www.msdmanuals.com/professional/pulmonary-disorders/pneumonia/community-acquired-pneumonia',
  ],
  val: [
    'DailyMed · 伐昔洛韦',
    'https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e59f15d0-c32a-4848-bdd5-fc2542e561c0',
  ],
  shingles: ['CDC · 疱疹传播防护', 'https://www.cdc.gov/shingles/about/index.html'],
  glaucomaEye: [
    'AAO · 原发性闭角型青光眼',
    'https://www.aao.org/education/preferred-practice-pattern/primary-angle-closure-disease-ppp',
  ],
};
