import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findTarget, nodeMatchesSelector, screenMatchesSignature } from '@/guide/match-selector';

describe('match-selector', () => {
  it('matches resource id', () => {
    const node = { viewId: 'com.google.android.youtube:id/menu_item_1', clickable: true };
    assert.equal(
      nodeMatchesSelector(node, {
        type: 'resourceId',
        value: 'com.google.android.youtube:id/menu_item_1',
      }),
      true,
    );
  });

  it('finds clickable text target', () => {
    const nodes = [
      { text: 'Other', clickable: false },
      { text: 'Search', clickable: true, bounds: { left: 1, top: 2, right: 3, bottom: 4 } },
    ];
    const hit = findTarget(nodes, [{ type: 'text', values: ['Search'] }]);
    assert.equal(hit?.text, 'Search');
  });

  it('returns null when no selector matches (never invent)', () => {
    const hit = findTarget([{ text: 'Foo' }], [{ type: 'text', values: ['Bar'] }]);
    assert.equal(hit, null);
  });

  it('matches screen signature tokens', () => {
    assert.equal(
      screenMatchesSignature([{ text: 'YouTube Home' }], ['youtube']),
      true,
    );
  });
});