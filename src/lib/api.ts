// All API traffic is same-origin under /api.
// - In production, nginx proxies /api/ to the backend on 127.0.0.1:8000.
// - In development, Vite proxies /api to http://127.0.0.1:8000.
export const API_BASE_URL = "/api";

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export function websocketUrl(path: string): string {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}${apiUrl(path)}`;
}
