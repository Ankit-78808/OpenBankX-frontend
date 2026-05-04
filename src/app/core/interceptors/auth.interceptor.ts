import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Auth Interceptor — Attaches the JWT Bearer token to every outgoing HTTP request.
 *
 * HOW IT WORKS:
 *   1. Angular calls this function before every HTTP request
 *   2. We get the token from AuthService (stored in localStorage)
 *   3. If a token exists, we clone the request and add the Authorization header
 *   4. The modified request is then sent to the server
 *
 * This is a "functional interceptor" (Angular 17+ style) — simpler than class-based.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  // If we have a token, attach it as a Bearer token in the Authorization header
  if (token) {
    const clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(clonedRequest);
  }

  // No token — send request as-is
  return next(req);
};
