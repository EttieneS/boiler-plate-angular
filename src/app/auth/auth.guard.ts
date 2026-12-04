import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const requireAuth: CanActivateFn & CanActivateChildFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.ensureUser().pipe(map((user) => user ? true : router.createUrlTree(['/auth/login'])));
};

export const redirectAuthenticated: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.ensureUser().pipe(map((user) => user ? router.createUrlTree(['/dashboard']) : true));
};

export const requirePermissions: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const permissions: unknown = route.data['permissions'];
  return auth.ensureUser().pipe(map((user) => {
    if (!user) return router.createUrlTree(['/auth/login']);
    if (Array.isArray(permissions) && permissions.every((permission) => typeof permission === 'number')
      && auth.hasPermissions(permissions)) return true;
    return router.createUrlTree(['/dashboard']);
  }));
};
