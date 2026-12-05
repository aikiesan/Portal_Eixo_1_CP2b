/**
 * Garante que todos os caminhos internos funcionem corretamente
 * tanto em desenvolvimento local quanto no subcaminho do GitHub Pages.
 */
export function withBase(path: string): string {
  if (!path) return import.meta.env.BASE_URL;
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) {
    return path;
  }

  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

/**
 * Compara o caminho atual da página com um item de navegação,
 * ignorando o prefixo de base do GitHub Pages.
 */
export function isActivePath(currentPathname: string, targetPath: string): boolean {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  let normalizedCurrent = currentPathname;

  if (base && normalizedCurrent.startsWith(base)) {
    normalizedCurrent = normalizedCurrent.slice(base.length) || '/';
  }

  const cleanCurrent = normalizedCurrent.replace(/\/+$/, '') || '/';
  const cleanTarget = targetPath.replace(/\/+$/, '') || '/';

  return cleanCurrent === cleanTarget;
}
