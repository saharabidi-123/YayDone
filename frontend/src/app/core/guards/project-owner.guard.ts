import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ProjectService } from '../services/project.service';
import { ToastService } from '../services/toast.service';

/**
 * Modification d'un projet : réservée à son propriétaire.
 * Le guard interroge l'API ; si l'utilisateur n'est pas propriétaire,
 * il est renvoyé vers la page du projet (ou la liste si le projet n'existe pas).
 */
export const projectOwnerGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const toast = inject(ToastService);
  const id = Number(route.paramMap.get('id'));

  return inject(ProjectService)
    .getById(id)
    .pipe(
      map((project) => {
        if (project.isOwner) return true;
        toast.info('Only the owner can edit this project');
        return router.createUrlTree(['/projects', id]);
      }),
      catchError(() => of(router.createUrlTree(['/projects']))),
    );
};
