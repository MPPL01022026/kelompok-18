/**
 * Resolves static assets placed in `frontend/public` cleanly on both localhost (`/`)
 * and subpath deployments such as GitHub Pages (`/kelompok-18/`).
 */
export function assetUrl(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const cleanPath = String(path).replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}
