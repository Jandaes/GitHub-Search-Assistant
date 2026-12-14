// ===== qualifiers.js =====
// Declarative dataset describing every GitHub search type and its qualifiers.
// Schema is defined in SPEC.md. Values are rendered by query-builder.js.
//
// Coverage is aligned with the official docs:
//   /search-github/searching-on-github/* (repos, code, issues/PR, discussions,
//   users, commits, topics, marketplace, packages, wikis, gists)
//   /search-github/getting-started-with-searching-on-github/sorting-search-results

export const LANGUAGES = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C', 'C++', 'C#',
  'PHP', 'Ruby', 'Swift', 'Kotlin', 'Scala', 'Shell', 'PowerShell', 'HTML', 'CSS',
  'SCSS', 'Vue', 'Dart', 'Lua', 'Perl', 'Haskell', 'Elixir', 'Erlang', 'Clojure',
  'Objective-C', 'R', 'Julia', 'Matlab', 'Groovy', 'Zig', 'Nim', 'OCaml', 'Lisp',
  'Assembly', 'Dockerfile', 'Makefile', 'Vim script', 'Jupyter Notebook', 'TeX',
  'CoffeeScript', 'PureScript', 'Elm', 'Gleam', 'Solidity', 'Tcl', 'Verilog',
  'VHDL', 'Fortran', 'COBOL', 'Prolog', 'Scheme', 'Racket', 'Awk', 'Less', 'Stylus',
];

// GitHub license search keywords (SPDX-ish). The field is a free-text combo so
// anything not in this suggestion list can still be typed.
export const LICENSE_KEYWORDS = [
  'mit', 'apache-2.0', 'gpl-3.0', 'gpl-2.0', 'lgpl-3.0', 'lgpl-2.1', 'agpl-3.0',
  'mpl-2.0', 'bsd-3-clause', 'bsd-2-clause', 'bsd-3-clause-clear', 'isc', 'unlicense',
  'cc0-1.0', 'cc-by-4.0', 'cc-by-sa-4.0', 'cc-by-3.0', 'cc-by-sa-3.0', 'epl-2.0',
  'epl-1.0', 'artistic-2.0', 'ofl-1.1', 'ofl-1.0', 'wtfpl', 'zlib', 'ms-pl', 'ms-rl',
  'postgresql', 'eupl-1.1', 'eupl-1.2', 'apsl-2.0', 'bsl-1.0', 'ncsa', 'cecill-2.1',
  'odbl-1.0', 'openssl', 'php-3.0', 'python-2.0', 'vim', 'zpl-2.1', 'x11', 'json',
  'libpng-2.0', 'sleepycat', 'sgi-b-2.0', 'hpnd', 'ijg', '0bsd', 'mit-0', 'upl-1.0',
];

const langOptions = LANGUAGES.map((l) => ({ value: l, label: l }));
const licenseOptions = LICENSE_KEYWORDS.map((l) => ({ value: l, label: l }));

const REACTIONS = [
  { key: 'reactionsPlus1', qualifier: 'reactions-+1', label: '👍 (+1)' },
  { key: 'reactionsMinus1', qualifier: 'reactions--1', label: '👎 (-1)' },
  { key: 'reactionsSmile', qualifier: 'reactions-smile', label: '😄 笑脸' },
  { key: 'reactionsTada', qualifier: 'reactions-tada', label: '🎉 欢呼' },
  { key: 'reactionsHeart', qualifier: 'reactions-heart', label: '❤️ 爱心' },
  { key: 'reactionsRocket', qualifier: 'reactions-rocket', label: '🚀 火箭' },
  { key: 'reactionsEyes', qualifier: 'reactions-eyes', label: '👀 眼睛' },
  { key: 'reactionsThinking', qualifier: 'reactions-thinking_face', label: '🤔 思考' },
];

// ---------- shared block builders ----------

function ownerBlock() {
  return {
    id: 'owner',
    title: '归属范围',
    desc: '限定在某个用户 / 组织 / 仓库内搜索',
    items: [
      { key: 'user', label: '用户 user:', kind: 'text', qualifier: 'user', placeholder: '用户名，或用 @me', allowNegate: true },
      { key: 'org', label: '组织 org:', kind: 'text', qualifier: 'org', placeholder: '组织名', allowNegate: true },
      { key: 'repo', label: '仓库 repo:', kind: 'text', qualifier: 'repo', placeholder: 'owner/name', allowNegate: true },
    ],
  };
}

function languageBlock() {
  return {
    id: 'language',
    title: '语言',
    items: [
      { key: 'language', label: '语言 language:', kind: 'multiOr', qualifier: 'language', options: langOptions, placeholder: '输入语言后回车，可多选', allowNegate: true },
    ],
  };
}

function visibilityItem(keyPrefix) {
  return {
    key: keyPrefix || 'visibility',
    label: '可见性 is:',
    kind: 'select',
    qualifier: 'is',
    options: [
      { value: 'public', label: '公开 public' },
      { value: 'private', label: '私有 private' },
    ],
  };
}

function issueGroups() {
  return [
    {
      id: 'status',
      title: '状态与类型',
      open: true,
      items: [
        {
          key: 'state', label: '状态', kind: 'select', qualifier: 'is',
          options: [
            { value: 'open', label: '打开 open' },
            { value: 'closed', label: '关闭 closed' },
          ],
        },
        {
          key: 'kindIs', label: '类型', kind: 'select', qualifier: 'is',
          options: [
            { value: 'issue', label: '仅 Issue' },
            { value: 'pr', label: '仅 Pull Request' },
          ],
        },
        { key: 'isMerged', label: '已合并 (is:merged)', kind: 'toggle', qualifier: 'is', value: 'merged' },
        { key: 'isUnmerged', label: '未合并 (is:unmerged)', kind: 'toggle', qualifier: 'is', value: 'unmerged' },
        { key: 'isQueued', label: '合并队列 (is:queued)', kind: 'toggle', qualifier: 'is', value: 'queued' },
        { key: 'isDraft', label: '草稿 (is:draft)', kind: 'toggle', qualifier: 'is', value: 'draft' },
        { key: 'isArchived', label: '已归档 (is:archived)', kind: 'toggle', qualifier: 'is', value: 'archived' },
        { key: 'isLocked', label: '已锁定 (is:locked)', kind: 'toggle', qualifier: 'is', value: 'locked' },
        { key: 'hasStatus', label: '有状态 has:status', kind: 'toggle', qualifier: 'has', value: 'status' },
        {
          key: 'reason', label: '关闭原因 reason:', kind: 'select', qualifier: 'reason',
          options: [
            { value: 'completed', label: '已完成 completed' },
            { value: 'not planned', label: '未计划 not planned' },
            { value: 'reopened', label: '重新打开 reopened' },
          ],
        },
        visibilityItem('visibility'),
      ],
    },
    {
      id: 'in',
      title: '搜索位置',
      items: [
        {
          key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
          options: [
            { value: 'title', label: '标题' },
            { value: 'body', label: '正文' },
            { value: 'comments', label: '评论' },
          ],
        },
      ],
    },
    ownerBlock(),
    {
      id: 'people',
      title: '相关人员',
      items: [
        { key: 'author', label: '作者 author:', kind: 'text', qualifier: 'author', placeholder: '用户名或 @me', allowNegate: true },
        { key: 'assignee', label: '受理人 assignee:', kind: 'text', qualifier: 'assignee', placeholder: '用户名或 @me', allowNegate: true },
        { key: 'mentions', label: '提及 mentions:', kind: 'text', qualifier: 'mentions', placeholder: '用户名', allowNegate: true },
        { key: 'commenter', label: '评论者 commenter:', kind: 'text', qualifier: 'commenter', placeholder: '用户名', allowNegate: true },
        { key: 'involves', label: '涉及 involves:', kind: 'text', qualifier: 'involves', placeholder: '用户名', allowNegate: true },
        { key: 'team', label: '团队 team:', kind: 'text', qualifier: 'team', placeholder: 'org/team' },
      ],
    },
    {
      id: 'meta',
      title: '标签与元数据',
      items: [
        { key: 'label', label: '标签 label:', kind: 'multiRepeat', qualifier: 'label', placeholder: '输入标签后回车', help: '回车添加下一个；多个标签为 AND 关系', allowNegate: true },
        { key: 'milestone', label: '里程碑 milestone:', kind: 'text', qualifier: 'milestone', placeholder: '里程碑名', allowNegate: true },
        { key: 'project', label: '项目 project:', kind: 'text', qualifier: 'project', placeholder: 'org/编号' },
        { key: 'linked', label: '关联 linked:', kind: 'select', qualifier: 'linked', options: [{ value: 'pr', label: 'PR' }, { value: 'issue', label: 'Issue' }] },
        {
          key: 'no', label: '缺失元数据 no:', kind: 'select', qualifier: 'no',
          options: [
            { value: 'label', label: '无标签' },
            { value: 'assignee', label: '无受理人' },
            { value: 'milestone', label: '无里程碑' },
            { value: 'project', label: '无项目' },
            { value: 'status', label: '无状态' },
          ],
        },
      ],
    },
    {
      id: 'counts',
      title: '数量指标',
      items: [
        { key: 'comments', label: '评论数 comments:', kind: 'number', qualifier: 'comments', opDefault: '>' },
        { key: 'interactions', label: '交互数 interactions:', kind: 'number', qualifier: 'interactions', opDefault: '>' },
        { key: 'reactions', label: '反应总数 reactions:', kind: 'number', qualifier: 'reactions', opDefault: '>' },
        ...REACTIONS.map((r) => ({ key: r.key, label: `${r.label} ${r.qualifier}:`, kind: 'number', qualifier: r.qualifier, opDefault: '>' })),
      ],
    },
    {
      id: 'time',
      title: '时间范围',
      desc: '日期格式 YYYY-MM-DD，支持 >、>=、<、<=、区间',
      items: [
        { key: 'created', label: '创建 created:', kind: 'date', qualifier: 'created', opDefault: '>=' },
        { key: 'updated', label: '更新 updated:', kind: 'date', qualifier: 'updated', opDefault: '>=' },
        { key: 'closedAt', label: '关闭 closed:', kind: 'date', qualifier: 'closed', opDefault: '>=' },
        { key: 'mergedAt', label: '合并 merged:', kind: 'date', qualifier: 'merged', opDefault: '>=' },
      ],
    },
    {
      id: 'review',
      title: '审查与提交状态',
      items: [
        {
          key: 'review', label: '审查结论 review:', kind: 'select', qualifier: 'review',
          options: [
            { value: 'approved', label: '通过 approved' },
            { value: 'changes_requested', label: '请求修改' },
            { value: 'required', label: '需要审查' },
            { value: 'none', label: '无审查 none' },
          ],
        },
        { key: 'reviewedBy', label: '审查人 reviewed-by:', kind: 'text', qualifier: 'reviewed-by', placeholder: '用户名或 @me' },
        { key: 'reviewRequested', label: '待审 review-requested:', kind: 'text', qualifier: 'review-requested', placeholder: '用户名或 @me' },
        {
          key: 'status', label: '提交状态 status:', kind: 'select', qualifier: 'status',
          options: [
            { value: 'pending', label: '等待中 pending' },
            { value: 'success', label: '成功 success' },
            { value: 'failure', label: '失败 failure' },
          ],
        },
        { key: 'head', label: '源分支 head:', kind: 'text', qualifier: 'head', placeholder: '分支名' },
        { key: 'base', label: '目标分支 base:', kind: 'text', qualifier: 'base', placeholder: '分支名' },
      ],
    },
  ];
}

// ---------- SEARCH_TYPES ----------

export const SEARCH_TYPES = [
  {
    id: 'repositories',
    label: '仓库',
    icon: 'repo',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-for-repositories',
    keywordLabel: '搜索仓库名称 / 描述 / README…',
    hint: '默认搜索仓库名称、描述与主题；使用 in: 可扩展到 README。',
    sort: {
      param: 's',
      orderParam: 'o',
      options: [
        { value: '', label: '最佳匹配' },
        { value: 'stars', label: 'Star 最多', order: 'desc' },
        { value: 'forks', label: 'Fork 最多', order: 'desc' },
        { value: 'updated', label: '最近更新', order: 'desc' },
      ],
    },
    groups: [
      {
        id: 'in',
        title: '搜索位置',
        open: true,
        items: [
          {
            key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
            options: [
              { value: 'name', label: '名称' },
              { value: 'description', label: '描述' },
              { value: 'readme', label: 'README' },
              { value: 'topics', label: '主题' },
            ],
          },
        ],
      },
      ownerBlock(),
      {
        id: 'metrics',
        title: '数据指标',
        items: [
          { key: 'stars', label: 'Star 数 stars:', kind: 'number', qualifier: 'stars', opDefault: '>' },
          { key: 'forks', label: 'Fork 数 forks:', kind: 'number', qualifier: 'forks', opDefault: '>' },
          { key: 'followers', label: '关注数 followers:', kind: 'number', qualifier: 'followers', opDefault: '>' },
          { key: 'size', label: '大小 size:', kind: 'number', qualifier: 'size', opDefault: '<', unit: 'KB' },
          { key: 'topicsCount', label: '主题数 topics:', kind: 'number', qualifier: 'topics', opDefault: '>' },
          { key: 'goodFirstIssues', label: '好上手 issue 数:', kind: 'number', qualifier: 'good-first-issues', opDefault: '>' },
          { key: 'helpWantedIssues', label: '求助 issue 数:', kind: 'number', qualifier: 'help-wanted-issues', opDefault: '>' },
        ],
      },
      languageBlock(),
      {
        id: 'topic',
        title: '主题与许可',
        items: [
          { key: 'topic', label: '主题 topic:', kind: 'text', qualifier: 'topic', placeholder: '如 react', allowNegate: true },
          { key: 'license', label: '许可 license:', kind: 'combo', qualifier: 'license', options: licenseOptions, placeholder: '如 mit / apache-2.0', allowNegate: true },
        ],
      },
      {
        id: 'attrs',
        title: '属性与可见性',
        items: [
          {
            key: 'fork', label: 'Fork', kind: 'select', qualifier: 'fork',
            options: [
              { value: 'true', label: '包含 fork (fork:true)' },
              { value: 'only', label: '仅 fork (fork:only)' },
            ],
            allowNegate: true,
          },
          visibilityItem('visibility'),
          { key: 'archived', label: '已归档 (archived:true)', kind: 'toggle', qualifier: 'archived', value: 'true', allowNegate: true },
          { key: 'mirror', label: '镜像 (mirror:true)', kind: 'toggle', qualifier: 'mirror', value: 'true', allowNegate: true },
          { key: 'template', label: '模板 (template:true)', kind: 'toggle', qualifier: 'template', value: 'true', allowNegate: true },
          { key: 'sponsorable', label: '可赞助 (is:sponsorable)', kind: 'toggle', qualifier: 'is', value: 'sponsorable' },
          { key: 'fundingFile', label: '含赞助文件 (has:funding-file)', kind: 'toggle', qualifier: 'has', value: 'funding-file' },
          { key: 'deployable', label: '可部署 (deployable:true)', kind: 'toggle', qualifier: 'deployable', value: 'true' },
          { key: 'deployed', label: '已部署 (deployed:true)', kind: 'toggle', qualifier: 'deployed', value: 'true' },
        ],
      },
      {
        id: 'time',
        title: '时间范围',
        desc: '日期格式 YYYY-MM-DD',
        items: [
          { key: 'created', label: '创建 created:', kind: 'date', qualifier: 'created', opDefault: '>=' },
          { key: 'pushed', label: '推送 pushed:', kind: 'date', qualifier: 'pushed', opDefault: '>=' },
        ],
      },
    ],
  },

  {
    id: 'code',
    label: '代码',
    icon: 'code',
    docs: 'https://docs.github.com/zh/search-github/github-code-search/understanding-github-code-search-syntax',
    keywordLabel: '要搜索的代码内容…',
    hint: '代码搜索：支持正则 /表达式/、精确 "短语"、布尔 AND/OR/NOT；排除用 NOT。',
    groups: [
      ownerBlock(),
      {
        id: 'enterprise',
        title: '企业',
        items: [{ key: 'enterprise', label: '企业 enterprise:', kind: 'text', qualifier: 'enterprise', placeholder: '企业名' }],
      },
      languageBlock(),
      {
        id: 'path',
        title: '路径、符号与内容',
        items: [
          { key: 'pathText', label: '路径 path:', kind: 'text', qualifier: 'path', placeholder: '如 src/**/*.js 或 /README\\.md$/', help: '支持 glob 与正则' },
          { key: 'filename', label: '文件名 filename:', kind: 'text', qualifier: 'filename', placeholder: '如 *.config.js 或 package.json', help: '匹配文件名，支持通配符' },
          { key: 'extension', label: '扩展名 extension:', kind: 'text', qualifier: 'extension', placeholder: '如 js / py / md', help: '按文件扩展名过滤' },
          { key: 'symbol', label: '符号 symbol:', kind: 'text', qualifier: 'symbol', placeholder: '函数 / 类名，支持正则' },
          { key: 'content', label: '仅内容 content:', kind: 'text', qualifier: 'content', placeholder: '只匹配文件内容，不含路径' },
        ],
      },
      {
        id: 'codeLicense',
        title: '许可证',
        items: [
          { key: 'license', label: '许可 license:', kind: 'combo', qualifier: 'license', options: licenseOptions, placeholder: '如 mit / apache-2.0', allowNegate: true },
        ],
      },
      {
        id: 'codeAttrs',
        title: '文件属性 (is:)',
        desc: '排除请开启右侧“排除”，生成 NOT is:xxx',
        items: [
          { key: 'isArchived', label: '已归档', kind: 'toggle', qualifier: 'is', value: 'archived', allowNegate: true },
          { key: 'isFork', label: 'Fork', kind: 'toggle', qualifier: 'is', value: 'fork', allowNegate: true },
          { key: 'isVendored', label: '第三方依赖', kind: 'toggle', qualifier: 'is', value: 'vendored', allowNegate: true },
          { key: 'isGenerated', label: '生成代码', kind: 'toggle', qualifier: 'is', value: 'generated', allowNegate: true },
        ],
      },
    ],
  },

  {
    id: 'issues',
    label: 'Issues',
    icon: 'issue',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-issues-and-pull-requests',
    keywordLabel: '搜索 Issue 标题 / 正文 / 评论…',
    hint: '默认同时搜索 Issue 与 PR，可用“类型”限定。',
    sort: {
      param: 's', orderParam: 'o',
      options: [
        { value: '', label: '最佳匹配' },
        { value: 'created', label: '最新创建', order: 'desc' },
        { value: 'updated', label: '最近更新', order: 'desc' },
        { value: 'comments', label: '评论最多', order: 'desc' },
        { value: 'reactions', label: '反应最多', order: 'desc' },
      ],
    },
    groups: issueGroups(),
  },

  {
    id: 'pullrequests',
    label: 'Pull requests',
    icon: 'pr',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-issues-and-pull-requests',
    keywordLabel: '搜索 Pull Request…',
    hint: '已默认限定为 Pull Request；可叠加审查状态、分支等。',
    sort: {
      param: 's', orderParam: 'o',
      options: [
        { value: '', label: '最佳匹配' },
        { value: 'created', label: '最新创建', order: 'desc' },
        { value: 'updated', label: '最近更新', order: 'desc' },
        { value: 'comments', label: '评论最多', order: 'desc' },
      ],
    },
    groups: [
      { id: 'prDefault', title: '类型', open: true, items: [{ key: 'isPr', label: '仅 PR (is:pr)', kind: 'toggle', qualifier: 'is', value: 'pr' }] },
      ...issueGroups(),
      {
        id: 'prReviewExtra',
        title: '团队 / 个人待审',
        items: [
          { key: 'userReviewRequested', label: '仅个人待审 user-review-requested:', kind: 'text', qualifier: 'user-review-requested', placeholder: '用户名或 @me' },
          { key: 'teamReviewRequested', label: '团队待审 team-review-requested:', kind: 'text', qualifier: 'team-review-requested', placeholder: '团队名' },
          { key: 'teamReviewRequestedUser', label: '团队成员待审 team-review-requested-user:', kind: 'text', qualifier: 'team-review-requested-user', placeholder: '用户名' },
          { key: 'reviewInvolves', label: '参与审查 review-involves:', kind: 'text', qualifier: 'review-involves', placeholder: '用户名' },
        ],
      },
    ],
  },

  {
    id: 'discussions',
    label: '讨论',
    icon: 'discuss',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-discussions',
    keywordLabel: '搜索 Discussion…',
    groups: [
      {
        id: 'status',
        title: '状态与类型',
        open: true,
        items: [
          {
            key: 'state', label: '状态', kind: 'select', qualifier: 'is',
            options: [{ value: 'open', label: '打开 open' }, { value: 'closed', label: '关闭 closed' }],
          },
          { key: 'answered', label: '已回答 (is:answered)', kind: 'toggle', qualifier: 'is', value: 'answered' },
          { key: 'unanswered', label: '未回答 (is:unanswered)', kind: 'toggle', qualifier: 'is', value: 'unanswered' },
          { key: 'isLocked', label: '已锁定 (is:locked)', kind: 'toggle', qualifier: 'is', value: 'locked' },
          { key: 'isUnlocked', label: '未锁定 (is:unlocked)', kind: 'toggle', qualifier: 'is', value: 'unlocked' },
          visibilityItem('visibility'),
        ],
      },
      {
        id: 'in',
        title: '搜索位置',
        items: [
          {
            key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
            options: [{ value: 'title', label: '标题' }, { value: 'body', label: '正文' }, { value: 'comments', label: '评论' }],
          },
        ],
      },
      ownerBlock(),
      {
        id: 'people',
        title: '相关人员',
        items: [
          { key: 'author', label: '作者 author:', kind: 'text', qualifier: 'author', placeholder: '用户名或 @me', allowNegate: true },
          { key: 'commenter', label: '评论者 commenter:', kind: 'text', qualifier: 'commenter', placeholder: '用户名', allowNegate: true },
          { key: 'answeredBy', label: '回答者 answered-by:', kind: 'text', qualifier: 'answered-by', placeholder: '用户名', allowNegate: true },
          { key: 'involves', label: '涉及 involves:', kind: 'text', qualifier: 'involves', placeholder: '用户名', allowNegate: true },
          { key: 'team', label: '团队 team:', kind: 'text', qualifier: 'team', placeholder: 'org/team' },
        ],
      },
      {
        id: 'meta',
        title: '标签与分类',
        items: [
          { key: 'label', label: '标签 label:', kind: 'multiRepeat', qualifier: 'label', placeholder: '输入标签后回车' },
          { key: 'category', label: '分类 category:', kind: 'text', qualifier: 'category', placeholder: '分类名' },
          { key: 'comments', label: '评论数 comments:', kind: 'number', qualifier: 'comments', opDefault: '>' },
        ],
      },
      {
        id: 'time',
        title: '时间范围',
        items: [
          { key: 'created', label: '创建 created:', kind: 'date', qualifier: 'created', opDefault: '>=' },
          { key: 'updated', label: '更新 updated:', kind: 'date', qualifier: 'updated', opDefault: '>=' },
        ],
      },
      {
        id: 'sortGroup',
        title: '排序',
        items: [
          {
            key: 'sortOrder', label: '排序 sort:', kind: 'select', qualifier: 'sort',
            options: [
              { value: 'created-desc', label: '最新创建' },
              { value: 'created-asc', label: '最早创建' },
              { value: 'updated-desc', label: '最近更新' },
              { value: 'updated-asc', label: '最久未更新' },
              { value: 'comments-desc', label: '评论最多' },
              { value: 'comments-asc', label: '评论最少' },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'users',
    label: '用户',
    icon: 'user',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-users',
    keywordLabel: '搜索用户名 / 名称 / 邮箱…',
    sort: {
      param: 's', orderParam: 'o',
      options: [
        { value: '', label: '最佳匹配' },
        { value: 'followers', label: '粉丝最多', order: 'desc' },
        { value: 'repositories', label: '仓库最多', order: 'desc' },
        { value: 'joined', label: '最新加入', order: 'desc' },
      ],
    },
    groups: [
      {
        id: 'in',
        title: '搜索位置',
        open: true,
        items: [
          {
            key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
            options: [
              { value: 'login', label: '登录名' },
              { value: 'name', label: '昵称' },
              { value: 'email', label: '邮箱' },
              { value: 'fullname', label: '全名' },
            ],
          },
        ],
      },
      {
        id: 'type',
        title: '账号类型与名称',
        items: [
          {
            key: 'type', label: '类型 type:', kind: 'select', qualifier: 'type',
            options: [{ value: 'user', label: '个人用户' }, { value: 'org', label: '组织' }],
          },
          { key: 'user', label: '用户名 user:', kind: 'text', qualifier: 'user', placeholder: '用户名', allowNegate: true },
          { key: 'org', label: '组织名 org:', kind: 'text', qualifier: 'org', placeholder: '组织名', allowNegate: true },
          { key: 'fullname', label: '全名 fullname:', kind: 'text', qualifier: 'fullname', placeholder: '名 姓（空格敏感）' },
        ],
      },
      {
        id: 'metrics',
        title: '数据指标',
        items: [
          { key: 'repos', label: '仓库数 repos:', kind: 'number', qualifier: 'repos', opDefault: '>' },
          { key: 'followers', label: '粉丝数 followers:', kind: 'number', qualifier: 'followers', opDefault: '>' },
          { key: 'followings', label: '关注数 followings:', kind: 'number', qualifier: 'followings', opDefault: '>' },
        ],
      },
      {
        id: 'profile',
        title: '资料',
        items: [
          languageBlock().items[0],
          { key: 'location', label: '位置 location:', kind: 'text', qualifier: 'location', placeholder: '城市 / 地区' },
          { key: 'sponsorable', label: '可赞助 (is:sponsorable)', kind: 'toggle', qualifier: 'is', value: 'sponsorable' },
        ],
      },
      {
        id: 'time',
        title: '时间',
        items: [{ key: 'created', label: '注册 created:', kind: 'date', qualifier: 'created', opDefault: '>=' }],
      },
    ],
  },

  {
    id: 'commits',
    label: '提交',
    icon: 'commit',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-commits',
    keywordLabel: '搜索提交信息…',
    groups: [
      ownerBlock(),
      {
        id: 'people',
        title: '作者与提交者',
        items: [
          { key: 'author', label: '作者 author:', kind: 'text', qualifier: 'author', placeholder: '用户名', allowNegate: true },
          { key: 'committer', label: '提交者 committer:', kind: 'text', qualifier: 'committer', placeholder: '用户名', allowNegate: true },
          { key: 'authorName', label: '作者名 author-name:', kind: 'text', qualifier: 'author-name', placeholder: '姓名' },
          { key: 'authorEmail', label: '作者邮箱 author-email:', kind: 'text', qualifier: 'author-email', placeholder: 'name@example.com' },
          { key: 'committerName', label: '提交者名 committer-name:', kind: 'text', qualifier: 'committer-name', placeholder: '姓名' },
          { key: 'committerEmail', label: '提交者邮箱 committer-email:', kind: 'text', qualifier: 'committer-email', placeholder: 'name@example.com' },
        ],
      },
      {
        id: 'hash',
        title: '哈希与合并',
        items: [
          { key: 'hash', label: '提交哈希 hash:', kind: 'text', qualifier: 'hash', placeholder: '完整 SHA' },
          { key: 'parent', label: '父提交 parent:', kind: 'text', qualifier: 'parent', placeholder: '父 SHA' },
          { key: 'tree', label: '树 tree:', kind: 'text', qualifier: 'tree', placeholder: '树 SHA' },
          {
            key: 'merge', label: '合并提交 merge:', kind: 'select', qualifier: 'merge',
            options: [
              { value: 'true', label: '合并提交 (merge:true)' },
              { value: 'false', label: '非合并 (merge:false)' },
            ],
          },
        ],
      },
      {
        id: 'visibility',
        title: '可见性',
        items: [visibilityItem('visibility')],
      },
      {
        id: 'time',
        title: '时间',
        items: [
          { key: 'authorDate', label: '作者时间 author-date:', kind: 'date', qualifier: 'author-date', opDefault: '>=' },
          { key: 'committerDate', label: '提交时间 committer-date:', kind: 'date', qualifier: 'committer-date', opDefault: '>=' },
        ],
      },
      {
        id: 'sortGroup',
        title: '排序',
        items: [
          {
            key: 'sortOrder', label: '排序 sort:', kind: 'select', qualifier: 'sort',
            options: [
              { value: 'author-date-desc', label: '作者时间 新→旧' },
              { value: 'author-date-asc', label: '作者时间 旧→新' },
              { value: 'committer-date-desc', label: '提交时间 新→旧' },
              { value: 'committer-date-asc', label: '提交时间 旧→新' },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'topics',
    label: '话题',
    icon: 'topic',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-topics',
    keywordLabel: '搜索话题名称…',
    groups: [
      {
        id: 'attrs',
        title: '话题属性',
        open: true,
        items: [
          {
            key: 'isCurated', label: '精选 is:', kind: 'select', qualifier: 'is',
            options: [
              { value: 'curated', label: '精选 (is:curated)' },
              { value: 'not-curated', label: '非精选 (is:not-curated)' },
            ],
          },
          {
            key: 'isFeatured', label: '推荐 is:', kind: 'select', qualifier: 'is',
            options: [
              { value: 'featured', label: '推荐 (is:featured)' },
              { value: 'not-featured', label: '非推荐 (is:not-featured)' },
            ],
          },
          { key: 'repositories', label: '关联仓库数 repositories:', kind: 'number', qualifier: 'repositories', opDefault: '>' },
        ],
      },
      {
        id: 'time',
        title: '时间',
        items: [{ key: 'created', label: '创建 created:', kind: 'date', qualifier: 'created', opDefault: '>=' }],
      },
    ],
  },

  {
    id: 'marketplace',
    label: 'Marketplace',
    icon: 'market',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-github-marketplace',
    keywordLabel: '搜索 Marketplace 应用 / Action…',
    hint: 'Marketplace 按关键词搜索，结果页可再用侧栏筛选分类、价格、类型。',
    groups: [],
  },

  {
    id: 'RegistryPackages',
    label: '软件包',
    icon: 'package',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-for-packages',
    keywordLabel: '搜索软件包名称…',
    groups: [
      {
        id: 'owner',
        title: '归属范围',
        open: true,
        items: [
          { key: 'user', label: '用户 user:', kind: 'text', qualifier: 'user', placeholder: '用户名', allowNegate: true },
          { key: 'org', label: '组织 org:', kind: 'text', qualifier: 'org', placeholder: '组织名', allowNegate: true },
        ],
      },
      {
        id: 'visibility',
        title: '可见性',
        items: [visibilityItem('visibility')],
      },
    ],
  },

  {
    id: 'wikis',
    label: 'Wiki',
    icon: 'wiki',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-wikis',
    keywordLabel: '搜索 Wiki 内容…',
    groups: [
      ownerBlock(),
      {
        id: 'in',
        title: '搜索位置',
        items: [
          {
            key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
            options: [{ value: 'title', label: '标题' }, { value: 'body', label: '正文' }],
          },
        ],
      },
      {
        id: 'time',
        title: '时间',
        items: [{ key: 'updated', label: '更新 updated:', kind: 'date', qualifier: 'updated', opDefault: '>=' }],
      },
    ],
  },

  {
    id: 'gists',
    label: 'Gist',
    icon: 'gist',
    baseUrl: 'https://gist.github.com/search',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-gists',
    keywordLabel: '搜索 Gist 内容…',
    groups: [
      {
        id: 'owner',
        title: '归属与属性',
        open: true,
        items: [
          { key: 'user', label: '用户 user:', kind: 'text', qualifier: 'user', placeholder: '用户名' },
          { key: 'stars', label: 'Star 数 stars:', kind: 'number', qualifier: 'stars', opDefault: '>' },
          { key: 'size', label: '大小 size:', kind: 'number', qualifier: 'size', opDefault: '>', unit: 'KB' },
          { key: 'anon', label: '包含匿名 (anon:true)', kind: 'toggle', qualifier: 'anon', value: 'true' },
          { key: 'forkOnly', label: '仅 fork (fork:only)', kind: 'toggle', qualifier: 'fork', value: 'only' },
        ],
      },
      {
        id: 'content',
        title: '内容筛选',
        items: [
          { key: 'filename', label: '文件名 filename:', kind: 'text', qualifier: 'filename', placeholder: '如 .bashrc' },
          { key: 'language', label: '语言 language:', kind: 'multiOr', qualifier: 'language', options: langOptions, placeholder: '输入语言后回车，可多选' },
          { key: 'extension', label: '扩展名 extension:', kind: 'text', qualifier: 'extension', placeholder: '如 coffee' },
        ],
      },
    ],
  },
];

// Map GitHub `?type=` values (and common aliases) to internal type ids.
export const TYPE_PARAM_MAP = {
  repositories: 'repositories',
  Repositories: 'repositories',
  code: 'code',
  Code: 'code',
  issues: 'issues',
  Issues: 'issues',
  pullrequests: 'pullrequests',
  pullRequests: 'pullrequests',
  discussions: 'discussions',
  Discussions: 'discussions',
  users: 'users',
  Users: 'users',
  commits: 'commits',
  Commits: 'commits',
  topics: 'topics',
  Topics: 'topics',
  marketplace: 'marketplace',
  Marketplace: 'marketplace',
  wikis: 'wikis',
  Wikis: 'wikis',
  RegistryPackages: 'RegistryPackages',
  registrypackages: 'RegistryPackages',
  packages: 'RegistryPackages',
};

export const SEARCH_TYPE_MAP = SEARCH_TYPES.reduce((acc, t) => {
  acc[t.id] = t;
  return acc;
}, {});
