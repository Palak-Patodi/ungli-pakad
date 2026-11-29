import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isRuko, isWhereAmI, matchIntent } from '@/guide/intent-matcher';

describe('intent-matcher', () => {
  it('matches bhajan task', () => {
    const m = matchIntent('YouTube pe bhajan lagao');
    assert.equal(m.taskId, 'youtube-bhajan');
    assert.equal(m.needsConfirmation, false);
  });

  it('asks confirmation when weak', () => {
    const m = matchIntent('kuch karna hai');
    assert.equal(m.taskId, null);
  });

  it('detects ruko', () => {
    assert.equal(isRuko('रुको'), true);
    assert.equal(isRuko('theek hai ruko'), true);
  });

  it('detects main kahan hoon', () => {
    assert.equal(isWhereAmI('main kahan hoon?'), true);
  });
});