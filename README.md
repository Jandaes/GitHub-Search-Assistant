# GitHub 搜索助手 · 可视化高级搜索（油猴脚本）

点击 GitHub 官方搜索框，弹出可视化面板：先选「搜索类型」（仓库 / 代码 / Issues / PR / 讨论 / 用户 / 提交 / 话题 / 软件包 / Wiki / Gist …），再勾选想要的规则（语言、Star 数、创建时间、标签、作者…），**你只需要输入要搜的内容**，脚本自动拼出符合 GitHub 官方语法的查询并跳转到结果页。

> 语法依据：[GitHub 代码搜索语法](https://docs.github.com/zh/search-github/github-code-search/understanding-github-code-search-syntax) · [了解搜索语法](https://docs.github.com/zh/search-github/getting-started-with-searching-on-github/understanding-the-search-syntax) · 各类型搜索（仓库/Issues/用户/提交…）官方文档。

**🔗 相关链接**

- GitHub 仓库：<https://github.com/Jandaes/GitHub-Search-Assistant>
- GreasyFork（油猴子安装 / 更新）：<https://greasyfork.org/zh-CN/scripts/607419>
- GitHub 直装：<https://raw.githubusercontent.com/Jandaes/GitHub-Search-Assistant/main/github-search-assistant.user.js>
- 更新日志：[CHANGELOG.md](CHANGELOG.md)

---

## ✨ 功能特性

- **可视化规则面板**：无需记忆 `stars:>1000`、`language:python`、`in:readme` 等语法，点选即可。
- **覆盖 12 种搜索类型**：仓库、代码、Issues、Pull requests、讨论、用户、提交、话题、Marketplace、**软件包**、Wiki、Gist（与官方 `type=` 一一对应，见 [docs/coverage.md](docs/coverage.md)）。
- **实时查询预览**：底部实时显示最终 GitHub 查询语句，支持一键复制、手改微调。
- **智能引号 / 正则 / 精确匹配**：含空格的词自动加引号；关键词可切换「普通 / 精确 `"…"` / 正则 `/…/`」。
- **布尔组合**：「添加关键词」可组合 `AND / OR / NOT`。
- **规则排除**：多数限定符可一键「排除」（`-qualifier`，代码搜索为 `NOT`）。
- **深色 / 浅色自适应**：跟随 GitHub 主题。
- **不侵入页面**：全部 UI 在 Shadow DOM 内，样式与 GitHub 隔离；仅在站点头部搜索框生效。
- **当前仓库 / 用户 / 组织范围**：在仓库页、组织页、用户主页打开时，自动带入 `repo:owner/name` / `org:name` / `user:name` 范围（可一键移除），对应 GitHub 自带的搜索范围选择。
- **条件计数**：底部实时显示「N 项条件」，随时知道已启用多少规则。
- **移动端适配**：窄屏下字段自动纵向排列，弹框占满可用高度。
- **可视化正则编辑器**：关键词切到「正则」会自动展开，用「片段 + 次数」鼠标拼装（文本/数字/字母/字符集合/分组/行首行尾…），实时中文说明、常用正则预设、示例文本高亮测试——**不懂正则也能用**。
- **更新日志弹框**：脚本版本变化时自动弹出「本次更新了什么」，也可点面板底部的版本号（如 `v1.1.0`）随时查看；历史见 [CHANGELOG.md](CHANGELOG.md)。
- **搜索历史 / 收藏**：自动记录最近搜索（存本地），可一键复用、★收藏、删除、清空。
- **日期可视化快捷**：日期字段旁提供「今天 / 昨天 / 最近 7·30·90 天 / 本月 / 上月 / 今年 / 去年」，点一下自动填好区间。
- **复制搜索链接**：一键复制等价的结果页 URL；点击底部「N 项条件」可一键清空。
- **搜索预设**：把当前条件组合命名保存（如“待审 PR”），顶部「快速」栏一键调出、可删除。
- **数值快捷**：Star / Fork / 关注 / 评论等数值旁提供 `>100 / >1000 / >10000` 一键填充。
- **配置导入/导出**：把历史、预设与全部偏好（主题/上次类型/图标位置与隐藏/各类型排序）导出为 JSON，换设备/重装可导入（自动合并去重、校验设置）。
- **冲突校验提示**：矛盾条件（如「已合并 + 未合并」）会在顶部黄色提示，不阻止搜索。
- **多语言 OR**：语言支持多选（回车添加），生成 `language:Python OR language:Go`。
- **空状态引导**：无历史/预设时显示 3 个可点击示例。
- **悬浮图标可拖动 / 可隐藏**：右下角图标可拖动并记住位置；右键（移动端长按）可隐藏或重置位置，面板底部可随时恢复。
- **历史筛选 / 展开**：历史可按类型筛选，超过 12 条可「更多 / 收起」。
- **查询复杂度提示**：超长或条件过多时给出提示，避免被 GitHub 截断。
- **手改语法高亮**：手改框下方只读分色预览（限定符/布尔/否定/引号/比较符）。
- **手改自动补全**：输入限定符或值前缀弹出建议，↑↓ 选择、Tab/Enter 选中。
- **无障碍**：打开面板时背景页面 `inert`，关闭恢复。
- **主题切换**：面板底部可切换「自动 / 浅色 / 深色」，选择会保存。
- **规则字段筛选**：面板顶部输入关键词即可过滤规则字段，字段多也不难找。
- **记住上次类型 / 新标签搜索**：自动回到上次的搜索类型；`Ctrl/⌘+Enter` 在新标签打开结果。
- **分组计数 / 清空**：每个规则组显示已选数量，可一键清空该组。
- **细节增强**：类型标签支持 Home/End 跳转；未闭合引号会提示。
- **智能默认**：按当前页面路径自动选类型（Issues/PR/Discussions/Commits）；记住每种类型的排序。
- **模板库**：面板底部「模板」，按场景一键套用常见查询。
- **项目链接**：面板底部提供 GitHub / GreasyFork 直达链接。
- **粘贴链接/查询解析**：粘贴 GitHub 搜索链接或 `is:issue is:open label:bug` 这类查询语句，自动拆解字段并推断类型。
- **快捷键帮助 / 字符数**：底部「快捷键」查看操作；查询超过 256 字符会标红提醒。
- **兼容/便利**：识别 GitHub `data-testid` 搜索框；中键点「搜索」新标签打开。
- **只看已选 / 历史搜索**：一键只显示已设置条件；历史多时可按关键词过滤。
- **全局快捷键 / 展开收起**：`Ctrl/⌘+Shift+K` 打开面板；规则分组可一键展开或收起。
- **数值/区间校验 + 类型徽标**：区间倒置会提示；类型标签显示已选条件数。
- **分组状态记忆 / 操作反馈**：记住分组展开状态；应用历史/预设后有提示。
- **预设改名 / 移动端键盘**：预设可改名；移动端输入框有合适的键盘提示。
- **排序升/降序**：可切换升序或降序，并按类型记住。
- **更多路径识别**：gist / topics / marketplace 页自动选对应类型；历史会记住排序方向。
- **配置更完整**：导出含排序方向与分组状态；预设也记忆排序方向。
- **代码搜索 filename/extension**：可按文件名与扩展名过滤。
- **PR 待审细分**：支持 `user-review-requested:` / `team-review-requested:`。
- **单步撤销**：重置/清空分组后可点提示条「撤销」恢复。
- **按类型清空历史**：筛选类型后清空只影响该类型。
- **复制查询摘要**：一键复制类型/关键词/查询/链接。
- **新标签打开**：可见「新标签」按钮；Shift+Enter 亦可。
- **代码 license:**：代码搜索可按许可证过滤。
- **类型提示**：顶栏副标题与标签 tooltip 显示当前类型说明。
- **快速栏可收起**：历史/预设多时可折叠，状态会记住。
- **字段筛选**支持分组标题/说明（搜「时间」等可命中整组）。
- **快捷入口**：点击头部搜索框、按 `/` 键，或右下角悬浮按钮均可打开。

## 📦 安装

1. 浏览器安装 **Tampermonkey**（油猴）扩展（Chrome / Edge / Firefox / Safari 均可）。
2. 打开 Tampermonkey 管理面板 →「实用工具 / Utilities」→ 导入，或直接把 `github-search-assistant.user.js` 拖入浏览器。
   - 也可点击「添加新脚本」，把 `github-search-assistant.user.js` 的全部内容粘贴进去保存。
3. 打开任意 `https://github.com/` 页面，右下角会出现蓝色搜索悬浮按钮即安装成功。

## 🚀 使用

1. 在 GitHub 页面**点击顶部搜索框**（或按 `/`、点右下角悬浮按钮）。
2. 顶部选择搜索类型，例如「仓库」。
3. 在「关键词 / 搜索内容」输入你要搜的词，例如 `machine learning`。
4. 按需展开下方分组勾选规则，例如：
   - 仓库：`语言=Python`、`Star 数 > 1000`、`创建时间 >= 2020-01-01`。
5. 底部会实时显示查询，例如：
   ```
   "machine learning" stars:>1000 language:Python created:>=2020-01-01
   ```
6. 点「搜索」跳转到 GitHub 结果页；或点「手改」直接编辑语句、点复制按钮复制查询。

### 各类型示例

| 场景 | 选择类型 | 面板操作 | 生成的查询 |
| --- | --- | --- | --- |
| 找 Star 多的 Python ML 仓库 | 仓库 | 关键词 `machine learning`，语言 Python，Star > 1000 | `"machine learning" stars:>1000 language:Python` |
| 在 React 仓库里搜 hook 代码 | 代码 | 关键词 `useEffect`，repo `facebook/react`，语言 JavaScript | `useEffect repo:facebook/react language:JavaScript` |
| 找某开源项目里带 good first issue 的未关闭 issue | Issues | 关键词，状态 open，标签 `good first issue` | `state:open label:"good first issue"` |
| 找我参与过的、涉及某人的 PR | Pull requests | 类型 is:pr，involves `@me` | `is:pr involves:@me` |
| 找关注者超过 500 的开发者 | 用户 | 关键词，粉丝 > 500 | `... followers:>500` |
| 搜某个仓库的提交记录 | 提交 | 关键词，repo `owner/name`，作者 `octocat` | `fix bug repo:owner/name author:octocat` |
| 搜 Gist | Gist | 关键词 | 跳转 `gist.github.com/search?q=...` |

### 快捷操作

| 操作 | 说明 |
| --- | --- |
| 点击顶部搜索框 / 按 `/` | 打开面板 |
| `Ctrl/⌘+Shift+K` | 在 GitHub 任意页面打开面板 |
| `?`（面板内、非输入时） | 打开快捷键帮助 |
| `Esc` | 关闭面板；字段筛选框有内容时先清空筛选 |
| `Enter`（在关键词框内） | 直接搜索 |
| `Ctrl/⌘+Enter` 或 `Shift+Enter`（关键词框内） | 在新标签打开结果 |
| 中键点击「搜索」/ 底部「新标签」 | 在新标签打开结果 |
| 「添加关键词」 | 增加一行关键词，并用 `AND/OR/NOT` 连接 |
| 关键词右侧 `普通/精确/正则` | 切换该行关键词的匹配方式 |
| 每条规则右侧「排除」 | 生成 `-规则`（代码搜索为 `NOT 规则`） |
| 底部「手改」 | 直接编辑最终查询语句 |
| 底部「复制」/「链接」/「摘要」 | 复制查询语句 / 结果链接 / 类型+关键词+查询+链接 摘要 |
| 底部「模板」/「快捷键」 | 搜索模板库 / 快捷键帮助 |
| 重置或清空分组后提示条的「撤销」 | 恢复上一步条件（单步） |
| 底部「查看官方语法文档 ↗」 | 打开当前类型的官方语法文档（代码类型为代码搜索语法） |

### 更新日志

- **自动弹出**：脚本通过 `localStorage` 记录上次运行的版本；检测到版本变化（或首次使用带版本的脚本）时，会在加载后弹出「更新日志」，列出本次更新内容，只弹一次。
- **随时查看**：打开搜索面板，点底部提示区的版本号（如 `v1.1.0`）即可再次查看。
- **完整历史**：仓库根目录 [CHANGELOG.md](CHANGELOG.md)（弹框里的「查看完整更新日志」会跳转到它）。
- 维护方式：发版时改 `package.json` 的 `version`，并在 `src/changelog.js` 顶部新增一条 `{ version, date, highlights }`，重新 `npm run build` 即可。

### 可视化正则编辑器（不懂正则也能用）

把关键词的匹配方式切到「正则」时，会自动展开一个可视化编辑器：

1. **按顺序添加片段**：每段选择「类型」（文本 / 任意字符 / 数字 / 字母 / 字符集合 / 分组 / 行首 / 行尾…）和「次数」（1 次 / 0或1 / 0+ / 1+ / 正好 N / N到M）。
2. **实时生成**：上方输入框同步得到正则，底部还有一句中文说明，例如「数字（1到3次），然后 文本“px”（1次）」。
3. **常用正则预设**：电子邮箱、URL、IPv4、日期、时间、十六进制颜色、中文、版本号等，选一下即可。
4. **示例测试**：粘贴一段文本，实时高亮匹配并显示「N 处匹配」，确认无误再搜索。
5. 也可以直接手写正则；点「同步手写」可把当前正则拆回可视化片段（环视/反向引用等暂不支持的语法会提示手动编辑）。

> 说明：生成的是 GitHub 代码搜索兼容的正则（不使用环视）。

### 搜索后再次打开会自动回填

搜索完（URL 变成 `/search?q=...&type=...`）之后，**再点击 GitHub 顶部的搜索框**，面板会把你当前正在看的这次搜索**原样回填**到各控件里（关键词、语言、Star 数、时间、标签、排除项、排序等），可以在此基础上继续微调，而不用重新点一遍。

- 由 `src/query-builder.js` 的 `parseQuery()` 解析 `?q=`：能识别的限定符填入对应控件，无法识别的部分原样保留在「手改 / 追加」中，**不会丢条件**。
- 支持引号短语 `"a b"`、正则 `/…/`、`NOT`/`-` 排除、区间 `a..b`、`>=` 等写法。

## 🚀 发布与自动更新（维护者）

本项目采用 **GitHub 源码为主 + Greasy Fork 分发**：

- **GitHub 直装 / 自动更新**：脚本内置
  `@updateURL` / `@downloadURL` 指向
  `https://raw.githubusercontent.com/Jandaes/GitHub-Search-Assistant/main/github-search-assistant.user.js`，
  从该 raw 地址安装的用户，Tampermonkey 会自动检测并更新。
- **Greasy Fork 用户**：Tampermonkey 向 Greasy Fork 取更新，所以每次发版需要把新文件同步到 Greasy Fork（半自动）。
- **Tampermonkey 检查频率**：默认每 24 小时检查一次，可在「设置 → 检查更新」里改为更频繁并开启「自动更新」。

### 版本号规则（SemVer）
版本号格式为 `MAJOR.MINOR.PATCH`（当前 `1.3.0`）：

- **MAJOR（主版本号）**：只有出现**不兼容的重大变更**（破坏性 UI / 数据格式 / 公共接口）才 +1，同时 MINOR、PATCH 归 0 → `2.0.0`。
- **MINOR（次版本号）**：**向下兼容的新功能** → +1，同时 PATCH 归 0 → `1.3.0` 变 `1.4.0`。
- **PATCH（修订版本号）**：**向下兼容的 Bug 修复** → +1 → `1.3.0` 变 `1.3.1`、`1.3.2`。

对应发版命令：`npm run release minor`（新功能）/ `patch`（修复）/ `major`（破坏性）。

### 发版步骤（一条命令 + 两步发布）
```bash
# 1. 在 src/changelog.js 顶部加一条本次更新说明
# 2. 升级版本 + 构建（patch/minor/major 或指定 x.y.z）
npm run release patch
# 3. 提交并打 tag —— 推送 tag 会触发 GitHub Actions 自动构建/测试/生成 Release
git add -A && git commit -m "release: v$(node -p "require('./package.json').version")"
git tag v$(node -p "require('./package.json').version") && git push origin main --tags
# 4. 打开 Greasy Fork 脚本页 →「更新脚本」，粘贴/上传 github-search-assistant.user.js → 保存
```

- GitHub Actions（[.github/workflows/release.yml](.github/workflows/release.yml)）在 **push tag `v*.*.*`** 时运行：安装依赖 → 构建 → 语法检查 → 测试 → 生成 Release 并附上 `.user.js`。
- Greasy Fork 脚本：https://greasyfork.org/zh-CN/scripts/607419
- 只要 `@version` 递增，两边的用户都会在下次检查时更新；版本不变则不会触发更新。

## 📚 常用示例（可直接粘到手改框）

| 场景 | 查询语句 |
|---|---|
| 热门 Python 仓库 | `language:Python stars:>1000` |
| 最近一年活跃的 React 仓库 | `react stars:>100 pushed:>2025-01-01` |
| 待我审的 PR | `is:pr review-requested:@me` |
| 我提的 issue | `is:issue author:@me` |
| 好上手的 issue | `is:issue is:open label:"good first issue"` |
| 无人认领的 bug | `is:issue is:open label:bug no:assignee` |
| 已合并的 PR | `is:pr is:merged` |
| 关闭但未合并的 PR | `is:pr is:closed is:unmerged` |
| 某组织的 Next.js 项目 | `org:vercel topic:nextjs` |
| 在 React 仓库里找 useEffect | `repo:facebook/react "useEffect" language:JavaScript` |
| 按文件名找配置 | `filename:*.config.js language:JavaScript` |
| 高星新项目 | `created:>2026-01-01 stars:>500` |
| 已回答的讨论 | `is:discussion answered` |
| 高影响力用户 | `octocat followers:>1000` |

> 也可以直接用面板点选：顶部「快速」栏的示例、日期/数值快捷、可视化正则编辑器都能生成这些语句。

## 🖼️ 本地预览（无需安装）

直接用浏览器打开 `demo/index.html`（内含一个仿 GitHub 头部），点击其中的搜索框即可体验面板效果。

## 🛠️ 开发

> 开发/测试需要 **Node.js ≥ 22.22.2**（`jsdom@31` 的要求；Node 20 会在测试加载阶段因 undici/zstd 缺失而失败）。仓库提供 `.nvmrc`（22.24.0）与 `package-lock.json`，CI 使用 `npm ci`；本地建议 `nvm use && npm ci`。


源码是模块化的 ESM，`build.mjs` 会把它们拼接成单个油猴脚本（剥离 `import`/`export`）：

```
src/
  styles.js         # Shadow DOM 内的 CSS（浅色/深色变量）
  qualifiers.js     # 各搜索类型 / 规则的数据定义（schema 见 SPEC.md）
  query-builder.js  # 纯函数：state <-> GitHub 查询语句 / URL（含 parseQuery 反向解析）
  ui.js             # Shadow DOM 界面、交互、实时预览
  main.js           # 启动：拦截搜索框、/ 快捷键、悬浮按钮
SPEC.md             # 数据 schema + 查询构建语义
build.mjs           # 构建脚本
test/               # node:test 单元测试 + jsdom DOM 冒烟测试
```

常用命令：

```bash
npm install          # 安装开发依赖（jsdom，用于 DOM 冒烟测试）
npm run build        # 生成 github-search-assistant.user.js 与 dist/ 版本
npm run test:core    # 查询引擎单元测试
npm test             # 单元 + 解析 + 对抗 + 覆盖 + 正则 + 历史/预设/配置 + 校验 + 更新日志 + DOM 冒烟测试
node --check github-search-assistant.user.js  # 语法检查
```

## 📂 目录

```
github-search-assistant.user.js   # ★ 最终油猴脚本（安装这个）
dist/github-search-assistant.user.js
src/ …                            # 源码
demo/index.html                   # 本地预览
docs/                             # 说明与评审记录
```

## ⚠️ 说明与限制

- 部分搜索（尤其**代码搜索**）需要登录 GitHub 才能返回结果，这是 GitHub 的权限限制。
- 限定符取值（如用户名、组织名、语言、许可证）是按官方语法拼接的字符串，是否命中取决于 GitHub 的实际索引。
- 脚本只拦截**站点头部**的搜索框，`/search` 结果页里的输入框仍保持原生行为，方便继续编辑。
- 若 GitHub 改版导致头部搜索框选择器失效，可改 `src/main.js` 的 `SEARCH_SELECTORS` 后重新 `npm run build`；此时右下角悬浮按钮始终可用。

## 📄 License

MIT

作者：janda
