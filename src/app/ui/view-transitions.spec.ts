import { navDirection } from './view-transitions';

describe('navDirection', () => {
  it('desliza entre Inicio, Blog y artículo, en el sentido del recorrido', () => {
    expect(navDirection('', 'blog')).toBe('forward');
    expect(navDirection('blog', '')).toBe('back');
    expect(navDirection('blog', 'blog/una-nota')).toBe('forward');
    expect(navDirection('blog/una-nota', 'blog')).toBe('back');
    expect(navDirection('blog', 'blog/unsubscribe')).toBe('page');
    expect(navDirection('', 'projects/nora')).toBe('page');
  });
});
