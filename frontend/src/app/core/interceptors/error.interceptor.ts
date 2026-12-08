import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/**
 * Gestion centralisée des erreurs HTTP :
 * - 401 (session expirée)   → déconnexion + retour à la page de connexion
 * - 0 (serveur injoignable) → notification
 * - 5xx (erreur serveur)    → notification
 * Les autres erreurs (400, 403, 404, 409) sont laissées aux pages, qui affichent
 * le message précis à côté du formulaire concerné.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        const isLoginAttempt = req.url.includes('/auth/login') || req.url.includes('/auth/register');

        if (err.status === 401 && !isLoginAttempt) {
          auth.logout(false);
          toast.info('Session expired', 'Please log in again.');
          router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
        } else if (err.status === 0) {
          toast.error("Can't reach the server", 'Check that the API is running.');
        } else if (err.status >= 500) {
          toast.error('Oops, something broke', 'The server had a problem. Please try again.');
        }
      }
      return throwError(() => err);
    }),
  );
};
