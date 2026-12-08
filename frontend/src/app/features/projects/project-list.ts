import { Component, computed, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { EmptyState } from '../../shared/components/empty-state/empty-state';

/** Liste des projets : ceux que je possède et ceux auxquels je participe. */
@Component({
  selector: 'yd-project-list',
  imports: [RouterLink, NgTemplateOutlet, EmptyState],
  templateUrl: './project-list.html',
  styleUrl: './project-list.scss',
})
export class ProjectList {
  protected readonly projectService = inject(ProjectService);

  protected readonly owned = computed(() => this.projectService.projects().filter((p) => p.isOwner));
  protected readonly joined = computed(() => this.projectService.projects().filter((p) => !p.isOwner));

  constructor() {
    this.projectService.load();
  }
}
