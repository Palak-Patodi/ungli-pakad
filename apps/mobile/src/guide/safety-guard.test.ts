import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { checkSafety } from '@/guide/safety-guard';

describe('safety-guard', () => {
  it('blocks denylisted packages', () => {
    const d = checkSafety('com.phonepe.app', []);
    assert.equal(d.ok, false);
    if (!d.ok) assert.equal(d.reason, 'package');
  });

  it('blocks payment keywords in UI', () => {
    const d = checkSafety('com.grofers.customerapp', ['Proceed to Pay']);
    assert.equal(d.ok, false);
    if (!d.ok) assert.equal(d.reason, 'keyword');
  });

  it('allows normal screens', () => {
    const d = checkSafety('com.google.android.youtube', ['Search', 'bhajan']);
    assert.equal(d.ok, true);
  });
});