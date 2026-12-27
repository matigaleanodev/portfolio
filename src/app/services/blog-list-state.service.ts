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

  /** Sobrevive a una recarga del artículo: el navegador ya no la conserva por sí mismo. */
  get scrollY(): number {
    return Number(sessionStorage.getItem(SCROLL_KEY));
  }

  set scrollY(value: number) {
    sessionStorage.setItem(SCROLL_KEY, String(value));
  }
}
