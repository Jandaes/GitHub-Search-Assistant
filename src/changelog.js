// ===== changelog.js =====
// Version history used by the "what's new" dialog. Keep newest first.
// The running version comes from package.json (injected as APP_VERSION by
// build.mjs); this list is only the human-facing notes.

export const CHANGELOG = [
  {
    version: '1.48.0',
    date: '2026-12-15',
    highlights: [
      '用户 / 组织主页自动识别当前范围：在 github.com/<user> 用户页打开面板自动带入 user:范围，组织主页自动带入 org:范围（通过页面 profile meta 标签确认，避免误判普通页面）。',
    ],
  },
  {
    version: '1.47.2',
    date: '2026-12-15',
    highlights: [
      'CI 稳定性加固：提交 package-lock.json，工作流改用 npm ci 与 .nvmrc（Node 22.24.0 固定），依赖不再随 npm install 漂移；未来 Node 要求变化会在 npm ci 阶段以明确的 engines 错误暴露。',
    ],
  },
  {
    version: '1.47.1',
    date: '2026-12-15',
    highlights: [
      '修复发布流水线：GitHub Actions 改用 Node 22（jsdom 31 要求 ≥22.22.2），此前固定 Node 20 导致 npm test 在加载 jsdom 时崩溃、Release 一直失败。',
      'package.json 增加 engines 约束并启用 engine-strict，README 补充开发环境 Node 版本要求。',
    ],
  },
  {
    version: '1.47.0',
    date: '2026-12-15',
    highlights: [
      '面板内按 ?（非输入状态）即可打开快捷键帮助弹层，不用去底部找链接；帮助里也补上了这条。',
    ],
  },
  {
    version: '1.46.1',
    date: '2026-12-15',
    highlights: [
      '文档：README「快捷操作」表补全近期快捷键（Ctrl/⌘+Shift+K、Shift+Enter、中键/新标签、摘要、模板、撤销、Esc 清筛选），并加 README 同步测试。',
    ],
  },
  {
    version: '1.46.0',
    date: '2026-12-15',
    highlights: [
      '「字段筛选」现在也匹配分组标题与说明：输入「时间」「标签」「许可」等词即可筛出对应分组下的全部字段。',
    ],
  },
  {
    version: '1.45.1',
    date: '2026-12-15',
    highlights: [
      '修复：切换搜索类型时清空「字段筛选」与「只看已选」视图，避免上一类型的筛选把新类型筛成「没有匹配的规则」。',
    ],
  },
  {
    version: '1.45.0',
    date: '2026-12-15',
    highlights: [
      '字段筛选框按 Esc 会先清空筛选，不会直接关闭面板；再按一次 Esc 才关闭。',
      '切换搜索类型时表单回到顶部（同类型内的规则勾选仍保留滚动位置）。',
    ],
  },
  {
    version: '1.44.0',
    date: '2026-12-14',
    highlights: [
      '配置导入/导出补齐「快速栏收起」状态：换设备/重装后快速栏的收起状态也能还原，导入时立即生效。',
    ],
  },
  {
    version: '1.43.0',
    date: '2026-12-14',
    highlights: [
      '历史/预设快速栏支持收起：点「收起」折叠成一个小按钮，再点「快速栏」展开；收起状态会记住，历史较多时更省空间。',
    ],
  },
  {
    version: '1.42.2',
    date: '2026-12-14',
    highlights: [
      '修复：导入配置后，分组展开状态与排序方向现在会立即应用到当前面板（此前仅写入本地存储，需刷新才生效）。',
    ],
  },
  {
    version: '1.42.1',
    date: '2026-12-14',
    highlights: [
      '修复：勾选规则、切换筛选等操作重渲染面板时，滚动位置不再跳回顶部。',
    ],
  },
  {
    version: '1.42.0',
    date: '2026-12-14',
    highlights: [
      '顶栏副标题随当前搜索类型显示该类型的官方提示（如代码搜索需登录、仓库搜索范围等）；类型标签也加上同样的悬浮说明。',
    ],
  },
  {
    version: '1.41.0',
    date: '2026-12-14',
    highlights: [
      '「查看官方语法文档」现在按当前搜索类型直达对应官方文档（仓库 / Issues / 用户 / 提交 / 讨论等），代码搜索仍指向专门的代码搜索语法页。',
    ],
  },
  {
    version: '1.40.0',
    date: '2026-12-14',
    highlights: [
      '代码搜索新增官方限定符 license:（按许可证过滤，常用 SPDX 可选、支持排除），覆盖文档同步。',
    ],
  },
  {
    version: '1.39.0',
    date: '2026-12-14',
    highlights: [
      'Issues / Pull requests 补齐官方限定符：has:status（有状态）、no:status（无状态）、review-involves:（参与审查）、team-review-requested-user:（团队成员待审）。',
    ],
  },
  {
    version: '1.38.0',
    date: '2026-12-14',
    highlights: [
      '底部新增可见的「新标签」按钮，一键在新标签打开搜索结果；关键词框 Shift+Enter 也可新标签打开（此前仅 Ctrl/⌘+Enter 与中键）。',
    ],
  },
  {
    version: '1.37.0',
    date: '2026-12-14',
    highlights: [
      '查询预览新增「摘要」按钮：一键复制包含搜索类型、关键词、查询语句与结果链接的文本，方便分享或记录。',
      '新增构建一致性测试：校验 dist 与根脚本一致、版本号一致、打包后无残留 import/export。',
    ],
  },
  {
    version: '1.36.0',
    date: '2026-12-14',
    highlights: [
      'PR 审查结论补上官方取值 review:none（无审查），可与 approved / changes_requested / required 一起选择。',
    ],
  },
  {
    version: '1.35.0',
    date: '2026-12-14',
    highlights: [
      '历史支持按类型清空：筛选到某个搜索类型时，清空按钮变为「清空该类型」，只删该类型的历史（仍保留收藏）。',
    ],
  },
  {
    version: '1.34.0',
    date: '2026-12-13',
    highlights: [
      '快捷键帮助弹层底部新增「官方覆盖对照」链接，方便查看每个搜索类型支持的限定符。',
      '覆盖对照文档同步补充代码 filename/extension 与 PR 团队/个人待审限定符，并新增文档一致性测试防遗漏。',
    ],
  },
  {
    version: '1.33.0',
    date: '2026-12-13',
    highlights: [
      '重置当前条件或清空某个分组后，顶部提示条会出现「撤销」，点一下即可恢复刚才的条件，避免误点丢失。',
    ],
  },
  {
    version: '1.32.0',
    date: '2026-12-13',
    highlights: [
      'Pull requests 补齐官方审查限定符：user-review-requested:（仅个人待审）与 team-review-requested:（团队待审）。',
    ],
  },
  {
    version: '1.31.0',
    date: '2026-12-13',
    highlights: [
      '代码搜索补齐官方限定符 filename:（按文件名，支持通配）与 extension:（按扩展名），并可解析/回填。',
    ],
  },
  {
    version: '1.30.0',
    date: '2026-12-13',
    highlights: [
      '配置导入/导出进一步包含：各类型的排序方向（升/降序）与分组展开/收起状态；换设备可完整还原。',
      '预设也会保存排序方向，套用预设时一并恢复。',
    ],
  },
  {
    version: '1.29.0',
    date: '2026-12-13',
    highlights: [
      '按页面路径选类型扩展：gist.github.com → Gist、/topics → 话题、/marketplace → Marketplace。',
      '历史记录会保存并恢复排序方向（升/降序），点历史即可回到当时的排序方式。',
    ],
  },
  {
    version: '1.28.0',
    date: '2026-12-13',
    highlights: [
      '排序支持升序/降序切换：排序选项旁新增「↓ 降序 / ↑ 升序」，按类型记住；URL 正确带上 o=desc / o=asc，也能从结果页 URL 读回。',
    ],
  },
  {
    version: '1.27.0',
    date: '2026-12-13',
    highlights: [
      '预设支持重命名：预设 chip 上点 ✎ 即可改名（与已有同名预设合并），不用删掉重建。',
      '移动端输入优化：关键词框回车键显示「搜索」、关闭自动大写/纠错；数字字段弹出数字键盘。',
    ],
  },
  {
    version: '1.26.0',
    date: '2026-12-13',
    highlights: [
      '记住分组展开/收起状态：你对每个搜索类型各分组的展开设置会保存，下次打开保持一致。',
      '应用历史/预设/模板后显示「已应用」轻提示，操作有反馈。',
    ],
  },
  {
    version: '1.25.0',
    date: '2026-12-13',
    highlights: [
      '新增数值/日期校验：数值非数字、区间起点大于终点、日期区间倒置时给出提示，避免搜出空结果。',
      '搜索类型标签显示已选条件数徽标，切换类型时一眼看出哪些类型已设置过滤。',
    ],
  },
  {
    version: '1.24.0',
    date: '2026-12-13',
    highlights: [
      '新增全局快捷键 Ctrl/⌘ + Shift + K：在 GitHub 任意页面直接打开搜索面板。',
      '规则分组支持「展开全部 / 收起全部」，长表单可一键铺开或收起。',
    ],
  },
  {
    version: '1.23.0',
    date: '2026-12-13',
    highlights: [
      '粘贴查询语句自动解析：把 `is:issue is:open label:bug` 之类查询粘到关键词框，自动拆成各字段，并根据 is:pr/is:issue/is:discussion 推断搜索类型。',
      '历史 chip 显示紧凑相对时间（刚刚 / 5m / 2h / 3d），一眼看出搜索新旧。',
    ],
  },
  {
    version: '1.22.0',
    date: '2026-12-12',
    highlights: [
      '配置导入/导出现在包含全部偏好设置：主题、上次搜索类型、悬浮图标位置与隐藏状态、各类型排序；换设备/重装可完整恢复。',
      '导入时会校验并过滤无效设置，避免损坏配置影响面板。',
    ],
  },
  {
    version: '1.21.0',
    date: '2026-12-12',
    highlights: [
      '新增「只看已选」视图：字段筛选栏一键只显示已设置的条件，复杂表单一目了然，再点恢复。',
      '历史支持关键词搜索：历史较多时出现搜索框，按内容即时过滤（输入时保持焦点）。',
    ],
  },
  {
    version: '1.20.0',
    date: '2026-12-12',
    highlights: [
      '搜索框识别更耐改版：新增 data-testid 系列选择器（global-nav / search-button / search-input），降低 GitHub 改版导致失效的概率。',
      '中键点击「搜索」按钮可直接在新标签打开结果（与 Ctrl/⌘+Enter 一致）。',
    ],
  },
  {
    version: '1.19.0',
    date: '2026-12-12',
    highlights: [
      '新增「快捷键」帮助面板：底部点「快捷键」查看键盘操作与悬浮图标手势。',
      '查询预览显示字符数（N 字符），超过 256 字符标红提醒可能被 GitHub 截断。',
    ],
  },
  {
    version: '1.18.0',
    date: '2026-12-12',
    highlights: [
      '粘贴 GitHub 搜索链接自动解析：在关键词框粘贴 `/search?q=...&type=...&s=...`，自动切换搜索类型并填入关键词、限定符与排序。',
    ],
  },
  {
    version: '1.17.0',
    date: '2026-12-12',
    highlights: [
      '面板底部新增「GitHub」「GreasyFork」链接，一键跳到项目仓库与油猴子安装/更新页；脚本元数据补充 homepage / source / website。',
    ],
  },
  {
    version: '1.16.0',
    date: '2026-12-12',
    highlights: [
      '新增「搜索模板库」：面板底部点「模板」，按 仓库 / Issues / Pull requests / 代码 / 讨论 / 用户 / 提交 分类，一键套用常见查询再微调。',
      '修复：使用「规则字段筛选」时，自动展开匹配到字段的分组，避免匹配项藏在折叠的分组里。',
    ],
  },
  {
    version: '1.15.0',
    date: '2026-12-12',
    highlights: [
      '按页面路径自动选类型：在仓库的 Issues / Pull requests / Discussions / Commits 页面打开面板时，自动切到对应搜索类型。',
      '记住每种类型的排序：你为某类型选择的排序会保存，下次打开该类型自动沿用。',
    ],
  },
  {
    version: '1.14.0',
    date: '2026-12-12',
    highlights: [
      '搜索类型标签支持 Home / End 键快速跳到第一个 / 最后一个类型（配合左右方向键）。',
      '新增未闭合引号提示：查询里有多余的引号时给出提示，避免被 GitHub 忽略或报错。',
    ],
  },
  {
    version: '1.13.0',
    date: '2026-12-12',
    highlights: [
      '分组已选计数与一键清空：每个规则分组标题右侧显示本组已选条件数，并可直接「清空」本组，其他分组不受影响。',
    ],
  },
  {
    version: '1.12.0',
    date: '2026-12-12',
    highlights: [
      '记住上次搜索类型：下次打开面板自动回到你上次用的类型（仓库/代码/Issues…），不用每次重选。',
      'Ctrl/⌘ + Enter 新标签打开搜索：在当前页按快捷键即可把结果在新标签打开，不离开当前页面。',
    ],
  },
  {
    version: '1.11.0',
    date: '2026-12-12',
    highlights: [
      '新增「规则字段筛选」：面板顶部搜索框输入关键词（如 stars、日期、license）即可过滤规则字段，无匹配时给出提示，点 × 清除。',
      '性能优化：缓存补全用的限定符列表，减少每次输入的全量遍历，打字更顺滑。',
    ],
  },
  {
    version: '1.10.0',
    date: '2026-12-12',
    highlights: [
      '主题可手动切换：面板底部「主题：自动 / 浅色 / 深色」，选择会保存；「自动」模式实时跟随 GitHub 页面主题变化。',
      '健壮性与兼容性加固：新增全类型空状态、异常/超长输入、URL 编码等测试，并加入 API 兼容守卫（不使用 :has 伪类、structuredClone、randomUUID）。',
    ],
  },
  {
    version: '1.9.0',
    date: '2026-12-11',
    highlights: [
      '手改框新增自动补全：输入 `rep` / `language:py` 等会弹出建议，↑↓ 选择、Tab/Enter 选中、Esc 关闭；支持限定符名称与语言/License 值。',
      'README 新增「常用示例」库（14 条场景化查询，可直接粘贴到手改框）。',
    ],
  },
  {
    version: '1.8.0',
    date: '2026-12-11',
    highlights: [
      '手改语法高亮：手改框下方新增只读高亮预览（限定符、AND/OR/NOT、否定、引号、比较符分色），顶部查询预览也升级为细粒度高亮。',
      '无障碍改进：打开面板时背景页面自动 inert / aria-hidden，关闭后恢复，键盘与读屏焦点不会跑到背景。',
    ],
  },
  {
    version: '1.7.0',
    date: '2026-12-11',
    highlights: [
      '搜索历史增强：顶部「快速」栏支持按类型筛选，超过 12 条时可用「更多 / 收起」展开全部（最多 30 条）。',
      '新增查询复杂度提示：查询超过 256 字符或条件过多时，面板顶部给出提示（不阻止搜索）。',
    ],
  },
  {
    version: '1.6.0',
    date: '2026-12-11',
    highlights: [
      '悬浮图标可拖动：按住鼠标/手指拖到任意位置，位置本地保存、刷新后恢复；窗口缩放自动约束不越界，拖动不会误打开面板。',
      '悬浮图标可隐藏/显示：右键（移动端长按）图标可选「隐藏图标 / 重置位置」；面板底部也有「隐藏图标 / 显示图标」切换，隐藏后仍可用搜索框或 `/` 打开。',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-12-11',
    highlights: [
      '语言支持「多选 OR」：输入多个语言（回车添加），自动生成 `language:Python OR language:Go`；单选行为保持不变，并提供语言建议。',
      '新增「空状态引导」：没有历史/预设时，面板顶部显示 3 个可点击示例（热门 Python 仓库 / 待我审的 PR / 好上手的 issue）。',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-12-11',
    highlights: [
      '新增「配置导入/导出」：把搜索历史与预设导出为 JSON，换设备/重装可一键导入（自动合并去重，损坏文件给出提示）。',
      '新增「冲突校验提示」：同时选择「已合并 + 未合并」「状态=打开 + 已合并」等矛盾条件时，面板顶部显示黄色警告（不阻止搜索）。',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-12-11',
    highlights: [
      '新增「搜索预设」：把当前条件组合命名保存，顶部「快速」栏一键调出、可删除，重复搜索不用重新点。',
      '新增「数值快捷」：Star / Fork / 关注 / 评论 / 反应等数值旁提供 >100、>1000、>10000 等一键填充。',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-12-11',
    highlights: [
      '新增「搜索历史」：自动记录最近搜索（本地保存），可一键复用、★收藏、删除、清空。',
      '新增日期「可视化快捷」：今天 / 昨天 / 最近7·30·90天 / 本月 / 上月 / 今年 / 去年，点一下就自动填好日期范围。',
      '新增「复制搜索链接」，并可点击底部「N 项条件」一键清空所有条件。',
    ],
  },
  {
    version: '1.1.1',
    date: '2026-12-11',
    highlights: [
      '新增自动更新配置：脚本内置 @updateURL/@downloadURL 指向 GitHub，从 GitHub 安装的用户可自动接收新版本。',
      '新增一键发版脚本（npm run release）与 GitHub Actions：打 tag 即自动构建、测试并生成 Release。',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-12-11',
    highlights: [
      '新增「可视化正则编辑器」：切到「正则」自动展开，鼠标按「片段 + 次数」拼装，带常用正则预设与示例高亮测试，不懂正则也能用。',
      '搜索后再次点击搜索框会自动回填上次的搜索条件（关键词、限定符、排除项、排序均可还原）。',
      '新增「软件包」搜索类型（共 12 种），并补齐 Gist / 讨论 / 用户 / 提交 / Wiki 等官方限定符。',
      '在仓库页 / 组织页打开时自动带入当前范围（repo: / org:），底部显示「N 项条件」，新增移动端自适应布局。',
      '修复：面板内输入字母被 GitHub 快捷键吞掉、手改框输入即关闭/抢焦点、reason:"not planned" 缺引号、fullname 空格值等。',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-11-26',
    highlights: [
      '首个版本：点击 GitHub 搜索框弹出可视化面板，覆盖仓库/代码/Issues/PR 等搜索类型。',
      '实时查询预览、普通/精确/正则关键词、AND/OR/NOT、规则排除、深浅色自适应、Shadow DOM 样式隔离。',
    ],
  },
];

/** Semver-ish compare. Returns 1 if a>b, -1 if a<b, 0 if equal. */
export function compareVersions(a, b) {
  const pa = String(a || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

export function currentVersion() {
  if (typeof APP_VERSION !== 'undefined' && APP_VERSION) return APP_VERSION;
  return (CHANGELOG[0] && CHANGELOG[0].version) || '0.0.0';
}

/**
 * Entries worth showing: when there's no previous version (first run of a
 * versioned build) show only the latest notes; otherwise every version newer
 * than lastVersion up to current.
 */
export function entriesToShow(lastVersion, current) {
  const cur = current || currentVersion();
  if (!lastVersion) {
    const latest = CHANGELOG.find((e) => e.version === cur) || CHANGELOG[0];
    return latest ? [latest] : [];
  }
  return CHANGELOG.filter((e) => (
    compareVersions(e.version, lastVersion) > 0 && compareVersions(e.version, cur) <= 0
  ));
}
