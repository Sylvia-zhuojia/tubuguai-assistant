import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { workStatus } from '../src/work-status.mjs';

const state = (...states) => workStatus(states.map(state => ({ state })));

test('同一期的多个平台只算一次，待确认和异常可以并存', () => {
  assert.deepEqual(state('filled', 'awaiting_user', 'scheduled'), ['pending']);
  for (const error of ['failed', 'not_logged_in', 'stopped']) {
    assert.deepEqual(state(error, 'published'), ['error']);
    assert.deepEqual(state('filled', error, 'failed'), ['error', 'pending']);
  }
});

test('已定时、执行中和部分发布的作品都不会被计入全部发布', () => {
  for (const s of ['scheduled', 'planned', 'pending', 'running']) {
    assert.deepEqual(state('published', s), ['queue']);
  }
  assert.deepEqual(state('published', 'published'), ['done']);
});

test('跳过、停用或没有任务的平台不会产生待办或虚假的发布记录', () => {
  assert.deepEqual(state(), ['idle']);
  const ignored = [{ state: 'skipped' }, { state: 'failed', disabled: true }];
  assert.deepEqual(workStatus(ignored), ['idle']);
  assert.deepEqual(workStatus([...ignored, { state: 'published' }]), ['done']);
});

const read = name => readFileSync(new URL('../src/web/' + name, import.meta.url), 'utf8');
const html = read('pages.html');
const ctx = vm.createContext({
  fetch: () => new Promise(() => {}), location: { hash: '#/archive' },
  setInterval() {}, addEventListener() {},
  document: { querySelector() { return null; }, addEventListener() {}, createElement() { return {}; } }
});
vm.runInContext(read('tbg.js') + '\n' + html.split('<script>')[1].split('</script>')[0], ctx);
const eps = [
  { episode: 10, name: 'AI 创作', nick: '创意', workStatus: ['pending', 'error'], views: 0 },
  { episode: 9, name: '剪辑', nick: '视听', workStatus: ['done'], views: 30 },
  { episode: 8, name: 'AI 记录', nick: '笔记', workStatus: ['done'], views: 40 }
];
const list = opts => ctx.workList(eps, { filter: 'all', query: '', sort: 'latest', ...opts }).map(e => e.episode);

test('作品库组合查询标题、简称、期数和发布状态，并保持原列表顺序', () => {
  assert.deepEqual(list({ query: 'ai创 作', filter: 'error' }), [10]);
  assert.deepEqual(list({ query: '第 10 期', filter: 'pending' }), [10]);
  assert.deepEqual(list({ query: '视听' }), [9]);
  assert.deepEqual(list({ query: 'ai', filter: 'queue' }), []);
  assert.deepEqual(list({ sort: 'views', filter: 'done' }), [8, 9]);
  assert.deepEqual(list({ sort: 'first' }), [8, 9, 10]);
  assert.deepEqual(list({}), [10, 9, 8]);
});

test('作品卡片保留多段标题，转义文本，排除停用平台', () => {
  const poster = ctx.workPoster({ ...eps[0], id: 'a/b', name: '<标题>｜片段一|片段二', covers: [],
    tasks: [{ state: 'filled' }, { state: 'published', disabled: true }] });
  assert.match(poster, /&lt;标题&gt;/);
  assert.match(poster, /片段一｜片段二/);
  assert.match(poster, /0\/1 平台已发布/);
  assert.match(poster, /#\/ep\/a%2Fb/);
});
