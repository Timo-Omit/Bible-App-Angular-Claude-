import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * API Key HTTP Interceptor (Functional)
 *
 * Automatically injects the API key header for all requests to scripture.api.bible
 * This centralizes API key management and ensures all Bible API calls are authenticated
 *
 * Usage: Registered in app.config.ts providers
 */
export const apiKeyInterceptor: HttpInterceptorFn = (req, next) => {
  // Only add API key for scripture.api.bible requests
  if (req.url.includes('scripture.api.bible')) {
    const clonedReq = req.clone({
      setHeaders: {
        'api-key': environment.apiKey,
        'Accept': '*/*'
      }
    });
    return next(clonedReq);
  }

  // Pass through all other requests unchanged
  return next(req);
};
