// apps/web/lib/auth.ts
export function setToken(token: string) {
  localStorage.setItem('sims_token', token);
}

export function getToken(): string | null {
  return localStorage.getItem('sims_token');
}

export function removeToken() {
  localStorage.removeItem('sims_token');
}

export function isAuthenticated(): boolean {
  return !!getToken();
}