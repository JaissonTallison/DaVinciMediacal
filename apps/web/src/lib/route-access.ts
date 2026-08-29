import type { UserRole } from '@/lib/types';

/**
 * Which roles may access each route. Mirrors the write-permission
 * ownership already enforced by the backend's @Roles() guards (the
 * source of truth) — a role only sees a screen here if it can act on
 * it or has a legitimate oversight/read reason to (e.g. GESTOR sees
 * clinical queues for oversight even though it can't perform the
 * clinical actions itself; the backend still rejects those actions).
 *
 * Routes not listed here are open to any authenticated role
 * (/dashboard, /relatorios — informational, no sensitive write scope).
 */
export const ROUTE_ROLES: Record<string, UserRole[]> = {
  '/recepcao': ['RECEPCIONISTA', 'GESTOR', 'ADMIN'],
  '/triagem': ['ENFERMEIRO', 'GESTOR', 'ADMIN'],
  '/atendimento': ['MEDICO', 'GESTOR', 'ADMIN'],
  '/alas/observacao': ['MEDICO', 'ENFERMEIRO', 'GESTOR', 'ADMIN'],
  '/alas/internacao': ['MEDICO', 'GESTOR', 'ADMIN'],
  '/farmacia': ['FARMACEUTICO', 'GESTOR', 'ADMIN'],
  '/odontologia': ['DENTISTA', 'RECEPCIONISTA', 'GESTOR', 'ADMIN'],
  '/pacientes': ['RECEPCIONISTA', 'MEDICO', 'ENFERMEIRO', 'GESTOR', 'ADMIN'],
  '/gestao/profissionais': ['ADMIN', 'GESTOR'],
  '/gestao/usuarios': ['ADMIN', 'GESTOR'],
  '/gestao/hospitais': ['ADMIN'],
  '/gestao/grade': ['ADMIN', 'GESTOR'],
};

function matchedRoute(pathname: string): string | null {
  const candidates = Object.keys(ROUTE_ROLES).filter(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  if (candidates.length === 0) return null;
  return candidates.reduce((longest, route) =>
    route.length > longest.length ? route : longest,
  );
}

export function isRouteAllowed(role: UserRole, pathname: string): boolean {
  const route = matchedRoute(pathname);
  if (!route) return true;
  return ROUTE_ROLES[route].includes(role);
}
