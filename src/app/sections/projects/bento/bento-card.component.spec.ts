import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach } from 'vitest';

import { BentoCardComponent } from './bento-card.component';
import { Project } from '../../../models/project.model';

const project = (stack: string[]): Project => ({
  slug: 'foodly-notes',
  title: 'Foodly Notes',
  excerpt: 'Excerpt',
  productType: 'App de recetas',
  primarySignal: 'Signal',
  proof: 'Proof',
  role: 'Role',
  architecture: 'Architecture',
  date: '2026-03-07',
  coverImage: '/assets/project.webp',
  featured: false,
  order: 1,
  stack,
  links: [{ label: 'GitHub', url: 'https://github.com/example', primary: true }],
});

describe('BentoCardComponent', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [BentoCardComponent],
      providers: [provideRouter([])],
    }),
  );

  const render = (stack: string[]) => {
    const fixture = TestBed.createComponent(BentoCardComponent);
    fixture.componentRef.setInput('project', project(stack));
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('muestra las primeras tres tecnologías como una lista discreta', () => {
    const items = render(['Angular', 'Ionic', 'Capacitor', 'Firebase']).querySelectorAll(
      '.bento-card__stack li',
    );

    expect([...items].map((item) => item.textContent?.trim())).toEqual([
      'Angular',
      'Ionic',
      'Capacitor',
    ]);
  });

  it('nombra la lista para lectores de pantalla', () => {
    const list = render(['Angular']).querySelector('.bento-card__stack');

    expect(list?.getAttribute('aria-label')).toBe('Tecnologías');
  });
});
