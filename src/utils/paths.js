const RAW_BASE = import.meta.env.BASE_URL || '/';
export const BASE_PREFIX = RAW_BASE === '/' ? '' : RAW_BASE.replace(/\/$/, '');

export function stripBase(pathname = '/') {
  let clean = pathname || '/';
  if (BASE_PREFIX && clean.startsWith(BASE_PREFIX)) {
    clean = clean.slice(BASE_PREFIX.length) || '/';
  }
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export function withBase(appPath = '/') {
  const normalized = appPath.startsWith('/') ? appPath : `/${appPath}`;
  if (!BASE_PREFIX) return normalized;
  return normalized === '/' ? `${BASE_PREFIX}/` : `${BASE_PREFIX}${normalized}`;
}
