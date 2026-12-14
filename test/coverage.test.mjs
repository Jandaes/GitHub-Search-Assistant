import test from 'node:test';
import assert from 'node:assert/strict';
import { parseQuery, buildQuery, buildSearchUrl, buildItemTerm } from '../src/query-builder.js';
import { SEARCH_TYPES, SEARCH_TYPE_MAP } from '../src/qualifiers.js';

const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const toks = (s) => norm(s).split(' ').sort().join(' ');
const same = (a, b) => assert.equal(toks(a), toks(b));
const rt = (type, q) => buildQuery(SEARCH_TYPE_MAP[type], parseQuery(SEARCH_TYPE_MAP[type], q));
const item = (type, key) => {
  for (const g of SEARCH_TYPE_MAP[type].groups) for (const it of g.items) if (it.key === key) return it;
  return null;
};
const has = (type, key) => !!item(type, key);

test('search types now include Packages (RegistryPackages)', () => {
  assert.ok(SEARCH_TYPE_MAP.RegistryPackages, 'packages type exists');
  assert.equal(SEARCH_TYPE_MAP.RegistryPackages.label, '软件包');
  assert.ok(has('RegistryPackages', 'user'));
  assert.ok(has('RegistryPackages', 'org'));
  assert.ok(has('RegistryPackages', 'visibility'));
});

test('code: content: qualifier is available', () => {
  assert.ok(has('code', 'content'));
  assert.equal(buildItemTerm(item('code', 'content'), 'README.md', {}, true), 'content:README.md');
  same(rt('code', 'foo content:bar repo:a/b'), 'foo content:bar repo:a/b');
});

test('issues: reason / locked / visibility / reactions coverage', () => {
  for (const k of ['reason', 'isLocked', 'visibility', 'reactionsMinus1', 'reactionsSmile', 'reactionsTada', 'reactionsRocket', 'reactionsEyes', 'reactionsThinking']) {
    assert.ok(has('issues', k), `issues has ${k}`);
  }
  same(rt('issues', 'is:closed reason:"not planned" is:locked is:public reactions-rocket:>5'),
    'is:closed is:locked is:public reason:"not planned" reactions-rocket:>5');
});

test('issues: type:pr / type:issue parse as is:pr / is:issue', () => {
  same(rt('issues', 'bug type:pr'), 'is:pr bug');
  same(rt('issues', 'bug type:issue'), 'is:issue bug');
});

test('issues: sort:comments-desc maps to the URL sort option', () => {
  const st = parseQuery(SEARCH_TYPE_MAP.issues, 'bug sort:comments-desc');
  assert.equal(st.sort, 'comments');
  assert.equal(norm(buildQuery(SEARCH_TYPE_MAP.issues, st)), 'bug');
  assert.match(buildSearchUrl(SEARCH_TYPE_MAP.issues, 'bug', st.sort), /&s=comments&o=desc/);
});

test('discussions: unanswered / locked / unlocked / answered-by / involves', () => {
  for (const k of ['unanswered', 'isLocked', 'isUnlocked', 'answeredBy', 'involves', 'commenter', 'visibility']) {
    assert.ok(has('discussions', k), `discussions has ${k}`);
  }
  same(rt('discussions', 'is:unanswered is:locked answered-by:octocat involves:becca category:Ideas comments:>3'),
    'is:unanswered is:locked answered-by:octocat involves:becca category:Ideas comments:>3');
});

test('users: fullname / user / org / sponsorable', () => {
  for (const k of ['fullname', 'user', 'org', 'sponsorable']) assert.ok(has('users', k), `users has ${k}`);
  assert.match(rt('users', 'fullname:nat friedman user:octocat is:sponsorable type:user'), /fullname:"nat friedman"/);
  same(rt('users', 'user:octocat is:sponsorable type:user'), 'user:octocat is:sponsorable type:user');
});

test('commits: merge select, committer-email, visibility, in-query sort', () => {
  for (const k of ['merge', 'committerEmail', 'visibility', 'sortOrder']) assert.ok(has('commits', k), `commits has ${k}`);
  const out = norm(rt('commits', 'merge:false is:public committer-email:a@b.com sort:author-date-desc'));
  same(out, 'merge:false is:public committer-email:a@b.com sort:author-date-desc');
});

test('repositories: boolean negation + deployable/deployed + license combo', () => {
  for (const k of ['archived', 'mirror', 'template']) {
    assert.ok(item('repositories', k).allowNegate, `${k} supports exclude`);
  }
  for (const k of ['deployable', 'deployed']) assert.ok(has('repositories', k), `repositories has ${k}`);
  const lic = item('repositories', 'license');
  assert.equal(lic.kind, 'combo');
  assert.ok(lic.options.some((o) => o.value === 'mit'));
  same(rt('repositories', 'cat -archived:true license:cc-by-4.0 deployable:true'),
    'cat -archived:true license:cc-by-4.0 deployable:true');
});

test('topics: curated / not-curated / featured / not-featured', () => {
  same(rt('topics', 'js is:not-curated is:not-featured repositories:>5000'),
    'js is:not-curated is:not-featured repositories:>5000');
});

test('wikis: in:title/body and updated', () => {
  assert.ok(has('wikis', 'in'));
  assert.ok(has('wikis', 'updated'));
  same(rt('wikis', 'usage in:title updated:>2016-01-01 repo:a/b'),
    'usage in:title repo:a/b updated:>2016-01-01');
});

test('gists: full official qualifier set round-trips', () => {
  for (const k of ['stars', 'size', 'anon', 'forkOnly', 'filename', 'language', 'extension', 'user']) {
    assert.ok(has('gists', k), `gists has ${k}`);
  }
  const q = 'cat stars:>100 user:octocat anon:true fork:only filename:.bashrc language:html extension:coffee size:>1000';
  same(rt('gists', q), q);
  assert.equal(buildSearchUrl(SEARCH_TYPE_MAP.gists, q, ''), 'https://gist.github.com/search?q=' + encodeURIComponent(q));
});

test('packages: builds the RegistryPackages search URL', () => {
  const st = parseQuery(SEARCH_TYPE_MAP.RegistryPackages, 'angular is:public user:codertocat');
  const url = buildSearchUrl(SEARCH_TYPE_MAP.RegistryPackages, buildQuery(SEARCH_TYPE_MAP.RegistryPackages, st), '');
  assert.match(url, /type=RegistryPackages/);
  assert.match(url, /is%3Apublic/);
});

test('code: filename:/extension: qualifiers are covered', () => {
  assert.ok(has('code', 'filename'));
  assert.ok(has('code', 'extension'));
  assert.equal(buildItemTerm(item('code', 'filename'), '*.js', {}, true), 'filename:*.js');
  assert.equal(buildItemTerm(item('code', 'extension'), 'js', {}, true), 'extension:js');
  same(rt('code', 'foo filename:*.js extension:py repo:a/b'), 'foo filename:*.js extension:py repo:a/b');
});

test('pull requests: user/team review-requested qualifiers', () => {
  assert.ok(has('pullrequests', 'userReviewRequested'));
  assert.ok(has('pullrequests', 'teamReviewRequested'));
  assert.equal(buildItemTerm(item('pullrequests', 'userReviewRequested'), '@me', {}, true), 'user-review-requested:@me');
  assert.equal(buildItemTerm(item('pullrequests', 'teamReviewRequested'), 'core', {}, true), 'team-review-requested:core');
  same(rt('pullrequests', 'is:pr user-review-requested:@me team-review-requested:core'), 'is:pr user-review-requested:@me team-review-requested:core');
});

test('pull requests: review:none is available', () => {
  const it = item('pullrequests', 'review');
  assert.ok(it.options.some((o) => o.value === 'none'));
  assert.equal(buildItemTerm(it, 'none', {}, true), 'review:none');
});

test('issues/PR: has:status, no:status, review-involves, team-review-requested-user', () => {
  assert.ok(has('issues', 'hasStatus'));
  assert.equal(buildItemTerm(item('issues', 'hasStatus'), true, {}, true), 'has:status');
  const no = item('issues', 'no');
  assert.ok(no.options.some((o) => o.value === 'status'));
  assert.ok(has('pullrequests', 'reviewInvolves'));
  assert.equal(buildItemTerm(item('pullrequests', 'reviewInvolves'), 'octocat', {}, true), 'review-involves:octocat');
  assert.ok(has('pullrequests', 'teamReviewRequestedUser'));
  assert.equal(buildItemTerm(item('pullrequests', 'teamReviewRequestedUser'), 'octocat', {}, true), 'team-review-requested-user:octocat');
});

test('code: license: qualifier is available', () => {
  assert.ok(has('code', 'license'));
  assert.equal(buildItemTerm(item('code', 'license'), 'mit', {}, true), 'license:mit');
});
