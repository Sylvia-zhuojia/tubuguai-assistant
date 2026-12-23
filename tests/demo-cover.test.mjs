import test from 'node:test';
import assert from 'node:assert/strict';
import { demoCover } from '../src/demo-cover.mjs';

test('所有演示作品的横竖版均使用纯图形封面', () => {
  for (let i=0; i<8; i++) for (const wide of [true,false]) {
    const svg = demoCover(i, wide);
    assert.ok(svg.includes(wide ? 'viewBox="0 0 960 720"' : 'viewBox="0 0 720 960"'));
    assert.doesNotMatch(svg, /<image|href=|data:image|undefined/i);
    assert.match(svg, /<text /);
  }
});
