import { Injectable, signal } from '@angular/core';

import { BlogPostSummary } from '../models/blog.model';

export type BlogSortOrder = 'newest' | 'oldest';

/** Conserva el listado, búsqueda, orden y posición mientras dura la sesión de navegación. */
@Injectable({ providedIn: 'root' })
export class BlogListStateService {
  posts: BlogPostSummary[] | null = null;
  scrollY = 0;
  readonly searchQuery = signal('');
  readonly sortOrder = signal<BlogSortOrder>('newest');
}
