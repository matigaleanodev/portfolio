import { afterEach, vi } from 'vitest';

import { BlogListStateService } from './blog-list-state.service';

describe('BlogListStateService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('conserva la posición aunque el almacenamiento esté bloqueado', () => {
    const blocked = () => {
      throw new DOMException('bloqueado', 'SecurityError');
    };
    vi.stubGlobal('sessionStorage', { getItem: blocked, setItem: blocked });
    const state = new BlogListStateService();

    expect(state.scrollY).toBe(0);
    state.scrollY = 320;
    expect(state.scrollY).toBe(320);
  });
});
