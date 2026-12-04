import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) =>
{
  const auth = inject(AuthService);
  const apiBase = new URL(environment.apiBaseUrl || globalThis.location?.origin || 'http://localhost');
  const requestUrl = new URL(request.url, globalThis.location?.origin || 'http://localhost');
  const apiPath = `${apiBase.pathname.replace(/\/$/, '')}/api/`;
  const csrfCookiePath = `${apiBase.pathname.replace(/\/$/, '')}/sanctum/csrf-cookie`;
  const isApiRequest = requestUrl.origin === apiBase.origin && requestUrl.pathname.startsWith(apiPath);
  const isCsrfCookieRequest = requestUrl.origin === apiBase.origin && requestUrl.pathname === csrfCookiePath;
  if (!isApiRequest && !isCsrfCookieRequest)
  {
    return next(request);
  }

  let apiRequest = request.clone({ withCredentials: true });
  for (const parameter of request.params.keys())
  {
    const snakeCaseParameter = toSnakeCase(parameter);
    if (snakeCaseParameter !== parameter)
    {
      const values = apiRequest.params.getAll(parameter) ?? [];
      let params = apiRequest.params.delete(parameter);
      for (const value of values)
      {
        params = params.append(snakeCaseParameter, value);
      }
      apiRequest = apiRequest.clone({ params });
    }
  }

  if (isApiRequest && isJsonRequestBody(apiRequest))
  {
    apiRequest = apiRequest.clone({ body: convertKeys(apiRequest.body, toSnakeCase) });
  }

  if (isApiRequest && !['GET', 'HEAD', 'OPTIONS'].includes(apiRequest.method))
  {
    const csrfToken = readCookie('XSRF-TOKEN');
    if (csrfToken && !apiRequest.headers.has('X-XSRF-TOKEN'))
    {
      apiRequest = apiRequest.clone({ setHeaders: { 'X-XSRF-TOKEN': csrfToken } });
    }
  }

  return next(apiRequest).pipe(
    map((event) => event instanceof HttpResponse
      ? event.clone({ body: convertKeys(event.body, toCamelCase) })
      : event),
    catchError((error: unknown) =>
    {
      if (error instanceof HttpErrorResponse && error.status === 401)
      {
        auth.invalidateUser();
      }
      if (error instanceof HttpErrorResponse)
      {
        return throwError(() => new HttpErrorResponse({
          error: convertKeys(error.error, toCamelCase),
          headers: error.headers,
          status: error.status,
          statusText: error.statusText,
          url: error.url ?? undefined,
        }));
      }
      return throwError(() => error);
    }),
  );
};

function isJsonRequestBody(request: HttpRequest<unknown>): boolean
{
  const body = request.body;
  if (body === null || typeof body !== 'object')
  {
    return false;
  }
  if (typeof FormData !== 'undefined' && body instanceof FormData)
  {
    return false;
  }
  if (typeof Blob !== 'undefined' && body instanceof Blob)
  {
    return false;
  }
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body))
  {
    return false;
  }
  if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams)
  {
    return false;
  }

  const contentType = request.headers.get('Content-Type');
  if (contentType && !contentType.toLowerCase().includes('application/json'))
  {
    return false;
  }

  return Array.isArray(body) || isPlainObject(body);
}

function readCookie(name: string): string | null
{
  if (typeof document === 'undefined')
  {
    return null;
  }

  const cookie = document.cookie.split('; ').find((entry) => entry.startsWith(`${name}=`));
  if (!cookie)
  {
    return null;
  }

  try
  {
    return decodeURIComponent(cookie.slice(name.length + 1));
  }
  catch
  {
    return cookie.slice(name.length + 1);
  }
}

function convertKeys(value: unknown, convertKey: (key: string) => string): unknown
{
  if (Array.isArray(value))
  {
    return value.map((item) => convertKeys(item, convertKey));
  }
  if (!isPlainObject(value))
  {
    return value;
  }

  return Object.fromEntries(Object.entries(value).map(([key, item]) => [
    convertKey(key),
    convertKeys(item, convertKey),
  ]));
}

function isPlainObject(value: unknown): value is Record<string, unknown>
{
  if (typeof value !== 'object' || value === null)
  {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function toCamelCase(value: string): string
{
  return value.replace(/_([a-z0-9])/g, (_, character: string) => character.toUpperCase());
}

function toSnakeCase(value: string): string
{
  return value.replace(/[A-Z]/g, (character) => `_${character.toLowerCase()}`);
}
