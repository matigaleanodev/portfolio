import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkRelease, notesPaths, planRelease } from './release.mjs';

const notes = (path) => (path.includes('v1.2.0') ? '# Notas' : '');
const lock = (version) => ({ version, packages: { '': { version } } });
const valid = {
  branch: 'release/1.2.0',
  pkg: { version: '1.2.0' },
  lock: lock('1.2.0'),
  notes,
  tags: ['v1.1.0', 'v1.0.0'],
  mainVersion: '1.1.0',
};

test('las notas son los dos archivos de Docs/releases', () => {
  assert.deepEqual(notesPaths('1.2.0'), ['Docs/releases/v1.2.0.es.md', 'Docs/releases/v1.2.0.md']);
});

test('checkRelease acepta una release coherente', () => {
  assert.deepEqual(checkRelease(valid), []);
});

test('checkRelease rechaza incoherencias', () => {
  for (const change of [
    { branch: 'release/1.2' },
    { branch: 'release/01.2.0' },
    { branch: 'release/v1.2.0' },
    { pkg: { version: '1.1.0' } },
    { lock: lock('1.1.0') },
    { lock: { version: '1.2.0', packages: { '': { version: '1.1.0' } } } },
    { notes: () => '' },
    { notes: (path) => (path.endsWith('.es.md') ? 'x' : '') },
    { tags: ['v1.2.0'] },
    { tags: ['v1.10.0'] },
    { tags: ['v1.0.0'], mainVersion: '1.1.0' },
    {
      branch: 'release/0.0.0',
      pkg: { version: '0.0.0' },
      lock: lock('0.0.0'),
      notes: () => 'x',
      tags: [],
      mainVersion: '0.0.0',
    },
  ]) {
    assert.notDeepEqual(checkRelease({ ...valid, ...change }), [], JSON.stringify(change));
  }
});

test('planRelease es idempotente y no mueve tags', () => {
  const sha = 'a'.repeat(40);
  const other = 'b'.repeat(40);
  for (const [state, action] of [
    [{ version: '0.0.0' }, 'skip'],
    [{}, 'create'],
    [{ tagSha: sha }, 'create'],
    [{ tagSha: sha, release: 'published' }, 'skip'],
    [{ tagSha: other }, 'fail'],
    [{ tagSha: other, release: 'published' }, 'fail'],
    [{ release: 'published' }, 'fail'],
    [{ tagSha: sha, release: 'draft' }, 'fail'],
    [{ tags: ['v1.3.0'] }, 'fail'],
    [{ tags: ['v1.1.0'] }, 'create'],
  ]) {
    const plan = planRelease({ version: '1.2.0', sha, tagSha: '', release: '', ...state });
    assert.equal(plan.action, action, JSON.stringify(state));
  }
});
