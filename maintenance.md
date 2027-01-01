# 维护指南

这个项目使用原生 HTML、CSS 和 JavaScript。根目录的 `index.html` 通过相对路径按顺序加载脚本，支持本地文件和 GitHub Pages 项目子目录。直接打开页面即可开发，改完文件后刷新页面。

## 文件对应关系

| 文件 | 用途 |
| --- | --- |
| [data/cases.js](../data/cases.js) | 患者资料、问答、查体、可选检查、参考诊断、评分要点和复盘 |
| [data/references.js](../data/references.js) | 来源键、显示标题及外部链接 |
| [src/medical.js](../src/medical.js) | 模拟检查目录、结果、药品选项和处方显示 |
| [src/scoring.js](../src/scoring.js) | 分项计分、安全提醒和复盘文案 |
| [src/lesson.js](../src/lesson.js) | 由病例内容生成跟诊示范的各个片段 |
| [src/motion.js](../src/motion.js) 与 [src/demo.js](../src/demo.js) | SVG 示意图、播放进度、跳转和调速 |
| [src/portraits.js](../src/portraits.js) | 角色图像文件的相对路径 |
| [src/app.js](../src/app.js) 与 [src/style.css](../src/style.css) | 页面交互、训练进度、本地存储和布局 |
| [scripts/build.mjs](../scripts/build.mjs) | 将脚本、样式、图标和角色素材打包为单个 HTML |
| [tests/clinic.test.mjs](../tests/clinic.test.mjs) | 检查数据、引用、演示片段、计分及部分安全规则 |

## 编辑病例

建议复制一例结构相近的虚构病例，在数组末尾追加。现有病例的 `id` 从 0 开始，与数组下标一致。请保留已有编号，以免已保存的训练记录指向其他病例。界面编号比 `id` 大 1。

| 字段 | 内容 |
| --- | --- |
| `v` | 依次是体温、心率、血压、呼吸频率、血氧饱和度和疼痛评分 |
| `q` | 6 条问答，每条包含主题、问题和回答。最后一条用于处方前的用药及过敏核对 |
| `e` | 4 个查体项目，每项包含名称、方法、所见和动画标识 |
| `key` | 评分关注的问答与查体项目，例如 `q0` 表示首条问答，`e1` 表示第二项查体 |
| `tests`、`useful`、`need` | 可选检查、病例中有价值的检查和至少应选一项的检查组。`need` 可以为空 |
| `demoTest` | 示范中回放的检查项目。填 `null` 时演示暂不开检查 |
| `options`、`advice` | 分别放 5 个诊断与 3 个交代选项。首项是参考答案，展示时重新排列 |
| `plans`、`allowNone` | 本题接受的方案编码和是否也接受不开药。空方案数组表示本例不要求门诊带药 |
| `urgent`、`fast` | 转运目的地和不计为等待延误的检查键。多个检查键以空格分隔 |
| `reason`、`checks`、`care`、`refs` | 诊断、检查、处置解析，以及参考资料键 |

### 提交前核对

1. 确认资料均为虚构，并由具备相应资质的带教人员审核临床内容。不要写入个人健康信息。
2. 在 `assets/characters/` 中添加两张角色关键帧，同步更新 `src/portraits.js` 的两个列表。新增检查或药物时还要核对目录和评分逻辑。
3. 部分模拟报告和图示依赖具体病例编号。新增病例时逐项查看 `src/medical.js`、`src/motion.js` 和 `src/lesson.js` 的分支，尤其是异常结果、图示位置和转运时机。
4. 如果病例总数、科室数或检查项目数有变化，同步调整测试断言及 README 的统计。运行 `npm test` 和 `npm run build`。
5. 分别打开 `index.html` 和生成的 `dist/linjing-clinic.html`，检查跟诊示范、体格检查、报告、处方、复盘以及刷新后的进度。自动化测试只检查程序行为，无法验证医学结论。

## 数据与版本

训练进度使用浏览器 `localStorage`，键名为 `linjing.clinic.training.v1`。同源页面可能共享该键。若调整病例编号、答案结构或存储格式，请先设计兼容或迁移方案。旧记录中的分数按提交时保存，回看时的详细解析会按当前规则重新计算。

[返回首页](../README.md)

