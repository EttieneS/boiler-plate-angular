import { environment } from '../../environments/environment';

export function apiUrl(path: string): string {
  const baseUrl = environment.apiBaseUrl.replace(/\/$/, '');
  const apiPath = path.replace(/^\//, '');
  return `${baseUrl}/api/${apiPath}`;
}
