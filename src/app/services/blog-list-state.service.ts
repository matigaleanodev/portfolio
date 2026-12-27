import { Injectable, signal } from '@angular/core';

import { BlogPostSummary } from '../models/blog.model';

export type BlogSortOrder = 'newest' | 'oldest';

/** Conserva el listado, búsqueda, orden y posición mientras dura la sesión de navegación. */
const SCROLL_KEY = 'blog-list-scroll';

@Injectable({ providedIn: 'root' })
export class BlogListStateService {
  posts: BlogPostSummary[] | null = null;
  readonly searchQuery = signal('');
  readonly sortOrder = signal<BlogSortOrder>('newest');

  private savedScrollY: number | null = null;

  /**
   * Sobrevive a una recarga del artículo, cuando el navegador ya no la conserva por sí mismo.
   * El almacenamiento puede estar bloqueado o lleno: en ese caso queda la copia en memoria.
   */
  get scrollY(): number {
    if (this.savedScrollY !== null) return this.savedScrollY;
    try {
      return Number(sessionStorage.getItem(SCROLL_KEY));
    } catch {
      return 0;
    }
  }

  set scrollY(value: number) {
    this.savedScrollY = value;
    try {
      sessionStorage.setItem(SCROLL_KEY, String(value));
    } catch {
      // Sin persistencia: la posición vale mientras no se recargue.
    }
  }
}
