import { Component, Input } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { ProjectsComponent } from './projects.component';
import { RevealDirective } from '../../ui/reveal.directive';
import { Project } from '../../models/project.model';
import { ProjectContentService } from '../../services/project-content.service';

@Component({
  selector: 'app-bento-card',
  standalone: true,
  template: '',
})
class BentoCardStubComponent {
  @Input({ required: true }) project!: Project;
}

const createProject = (overrides: Partial<Project>): Project => ({
  slug: 'project',
  title: 'Project',
  excerpt: 'Excerpt',
  productType: 'Platform',
  primarySignal: 'Backend signal',
  proof: 'Visible product proof',
  role: 'Built the platform',
  architecture: 'Architecture decisions',
  date: '2026-03-07',
  coverImage: '/assets/project.webp',
  featured: false,
  order: 1,
  stack: ['API'],
  links: [{ label: 'GitHub', url: 'https://github.com/example', primary: true }],
  ...overrides,
});

describe('ProjectsComponent', () => {
  let fixture: ComponentFixture<ProjectsComponent>;

  const getProjectsMock = vi.fn(() => of([] as Project[]));

  const projectContentMock: Pick<ProjectContentService, 'getProjects'> = {
    getProjects: getProjectsMock,
  };

  beforeEach(async () => {
    getProjectsMock.mockReset();
    getProjectsMock.mockReturnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [ProjectsComponent],
      providers: [{ provide: ProjectContentService, useValue: projectContentMock }],
    })
      .overrideComponent(ProjectsComponent, {
        set: {
          imports: [BentoCardStubComponent, RevealDirective],
        },
      })
      .compileComponents();
  });

  it('debería crearse', () => {
    fixture = TestBed.createComponent(ProjectsComponent);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('bentoItems debería devolver [] cuando no hay proyectos', () => {
    fixture = TestBed.createComponent(ProjectsComponent);

    expect(fixture.componentInstance.bentoItems()).toEqual([]);
  });

  it('bentoItems deja afuera lo que no está en el Bento, como Portfolio', () => {
    getProjectsMock.mockReturnValueOnce(
      of([createProject({ slug: 'portfolio' }), createProject({ slug: 'foodly-notes' })]),
    );

    fixture = TestBed.createComponent(ProjectsComponent);

    expect(fixture.componentInstance.bentoItems().map((p) => p.slug)).toEqual(['foodly-notes']);
  });
  it('renderiza solo los proyectos del Bento, en el orden del Bento', () => {
    getProjectsMock.mockReturnValueOnce(
      of([
        createProject({ slug: 'matinotas', order: 1 }),
        createProject({ slug: 'portfolio', order: 2 }),
        createProject({ slug: 'daywave', order: 3 }),
        createProject({ slug: 'nora', order: 4 }),
      ]),
    );

    fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const items = Array.from(el.querySelectorAll('li.bento__item'));

    expect(items.map((item) => item.getAttribute('data-slug'))).toEqual([
      'daywave',
      'nora',
      'matinotas',
    ]);
    expect(el.querySelectorAll('app-bento-card').length).toBe(3);
  });
});
