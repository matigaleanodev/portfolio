import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Las reglas de versión, idempotencia y tags se prueban en scripts/release.test.mjs.
const workflow = readFileSync(join(process.cwd(), '.github/workflows/release.yml'), 'utf8');

describe('workflow de release', () => {
  it('publica después de integrar en main, validando ese commit', () => {
    expect(workflow).toContain('  push:\n    branches: [main]\n');
    expect(workflow).not.toContain('pull_request:');
    expect(workflow).toContain('uses: ./.github/workflows/ci.yml');
  });

  it('exige el merge de la rama release de este repositorio', () => {
    expect(workflow).toContain('.head.ref == \\"release/$version\\"');
    expect(workflow).toContain('.merge_commit_sha == \\"$GITHUB_SHA\\"');
  });

  it('crea el tag anotado sin pisar uno existente y marca la release como última', () => {
    expect(workflow).toContain('if [[ -z "$tag_sha" ]]; then');
    expect(workflow).toContain('git/tags');
    expect(workflow).toContain('--verify-tag');
    expect(workflow).toContain('--latest');
    expect(workflow).not.toMatch(/--force|-X (DELETE|PATCH)/);
  });
});
