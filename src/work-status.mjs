// 同一作品可以同时有待确认和异常平台。按作品计数，不按平台累加。
export function workStatus(tasks) {
  const active = tasks.filter(t => t.state !== 'skipped' && !t.disabled);
  const has = (...states) => active.some(t => states.includes(t.state));
  const flags = [];
  if (has('failed', 'not_logged_in', 'stopped')) flags.push('error');
  if (has('filled', 'awaiting_user')) flags.push('pending');
  if (flags.length) return flags;
  if (!active.length) return ['idle'];
  if (active.every(t => t.state === 'published')) return ['done'];
  return ['queue'];
}
