import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { BentoCardComponent } from './bento/bento-card.component';
import { bentoProjects } from './bento/bento-projects';
import { ProjectContentService } from '../../services/project-content.service';
import { Project } from '../../models/project.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { RevealDirective } from '../../ui/reveal.directive';

@Component({
  selector: 'app-projects',
  imports: [RevealDirective, BentoCardComponent],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
})
export class ProjectsComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly projectContent = inject(ProjectContentService);

  readonly projects = signal<Project[]>([]);
  readonly errorMessage = signal('');

  constructor() {
    this.projectContent
      .getProjects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => {
          this.projects.set(projects);
        },
        error: (error: unknown) => {
          const message =
            error instanceof Error ? error.message : 'Unexpected error loading projects.';
          this.errorMessage.set(message);
        },
      });
  }

  readonly bentoItems = computed(() => bentoProjects(this.projects()));
}
