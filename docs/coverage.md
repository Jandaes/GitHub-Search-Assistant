# 官方搜索能力覆盖对照

对照 GitHub 官方文档逐项核对（2026-12）。`✓` = 已支持；`≈` = 可通过「手改 / 排除 / 自由输入」覆盖；`—` = 官方本身不提供对应查询限定符。

## 搜索类型（`?type=`）

| 类型 | 官方 type | 插件 | 说明 |
| --- | --- | --- | --- |
| 仓库 | `repositories` | ✓ | |
| 代码 | `code` | ✓ | 需登录 |
| Issues | `issues` | ✓ | |
| Pull requests | `pullrequests` | ✓ | |
| 讨论 | `discussions` | ✓ | |
| 用户 | `users` | ✓ | |
| 提交 | `commits` | ✓ | |
| 话题 | `topics` | ✓ | |
| Marketplace | `marketplace` | ✓ | 官方无查询限定符，靠结果页侧栏筛选 |
| 软件包 | `RegistryPackages` | ✓ | |
| Wiki | `wikis` | ✓ | |
| Gist | `gist.github.com/search` | ✓ | |

## 各类型限定符

### 仓库 Repositories
`in:name,description,topics,readme` ✓ · `user:` `org:` `repo:` ✓ · `size:` `followers:` `forks:` `stars:` ✓ · `created:` `pushed:` ✓ · `language:` ✓ · `topic:` `topics:` ✓ · `license:` ✓（自由输入 + 常用 SPDX 建议） · `is:public/private` ✓ · `mirror:true` `template:true` `archived:true` ✓（均可「排除」） · `fork:true/only` ✓ · `good-first-issues:` `help-wanted-issues:` ✓ · `is:sponsorable` ✓ · `has:funding-file` ✓ · `deployable:true` `deployed:true` ✓ · `props.自定义属性:值` ≈（手改；仅限组织内搜索）

### 代码 Code search
`repo:` `org:` `user:` `enterprise:` ✓ · `language:` ✓ · `path:`（glob/正则）✓ · `filename:` ✓ · `extension:` ✓ · `symbol:` ✓ · `content:` ✓ · `license:` ✓ · `is:archived/fork/vendored/generated` ✓（可排除 → `NOT is:...`） · 精确 `"…"` / 正则 `/…/` / 布尔 `AND OR NOT` / 括号分组 ✓（关键词区 + 手改） · 大小写敏感 `/(?-i)…/` ≈（正则手写）

### Issues / Pull requests
`in:title,body,comments` ✓ · `user:` `org:` `repo:` ✓ · `is:open/closed/issue/pr/merged/unmerged/queued/draft/archived/locked` ✓ · `reason:completed/"not planned"/reopened` ✓ · `author:` `assignee:` `mentions:` `commenter:` `involves:` `team:` ✓ · `label:`（多标签 AND；逗号 OR 可手改）✓ · `milestone:` `project:` `linked:pr/issue` `no:label/assignee/milestone/project` ✓ · `comments:` `interactions:` `reactions:` 及 `reactions-±1 / smile / tada / heart / rocket / eyes / thinking_face` ✓ · `created:` `updated:` `closed:` `merged:` ✓ · `review:` `reviewed-by:` `review-requested:` `user-review-requested:` `team-review-requested:` `team-review-requested-user:` `review-involves:` `status:` `has:status` `no:status` `head:` `base:` ✓ · `is:public/private` ✓ · `type:pr/issue` 别名 ✓（解析时映射为 `is:`） · 排序 `sort:comments/created/updated/reactions…` ✓

### 讨论 Discussions
`in:title,body,comments` ✓ · `user:` `org:` `repo:` ✓ · `is:open/closed/answered/unanswered/locked/unlocked` ✓ · `is:public/private` ✓ · `author:` `commenter:` `answered-by:` `involves:` `team:` ✓ · `label:` `category:` `comments:` ✓ · `created:` `updated:` ✓ · 排序 `sort:created/updated/comments-(asc|desc)` ✓

### 用户 Users
`in:login,name,email,fullname` ✓ · `type:user/org` ✓ · `user:` `org:` `fullname:`（空格敏感）✓ · `repos:` `followers:` `followings:` ✓ · `location:` `language:` `created:` ✓ · `is:sponsorable` ✓

### 提交 Commits
`user:` `org:` `repo:` ✓ · `author:` `committer:` `author-name:` `committer-name:` `author-email:` `committer-email:` ✓ · `hash:` `parent:` `tree:` ✓ · `merge:true/false` ✓ · `is:public/private` ✓ · `author-date:` `committer-date:` ✓ · 排序 `sort:author-date/committer-date-(asc|desc)` ✓

### 话题 Topics
`is:curated/not-curated` ✓ · `is:featured/not-featured` ✓ · `repositories:` ✓ · `created:` ✓

### 软件包 Packages
`user:` `org:` ✓ · `is:public/private` ✓

### Wiki
`user:` `org:` `repo:` ✓ · `in:title/body` ✓ · `updated:` ✓

### Gist
`user:` ✓ · `stars:` `size:` ✓ · `anon:true` ✓ · `fork:only` ✓ · `filename:` `language:` `extension:` ✓ · `NOT` ✓

### Marketplace
官方文档未提供查询限定符（通过结果页侧栏按分类/价格/类型筛选）。插件提供关键词搜索 + 文档链接。

## 仍可进一步扩展（非必需）
- 仓库自定义属性 `props.<name>:<value>`（仅组织内有效，建议手改）。
- 旧版代码搜索（legacy code search）语法——新代码搜索已取代。
- `sort:reactions-*` 的每种表情单独排序项（当前支持常用项与 URL 排序）。
- 搜索历史 / 收藏搜索（可基于 localStorage 扩展）。
