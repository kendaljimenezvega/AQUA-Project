/**
 * Protected Admin Route Component
 * Restricts access to admin-only routes (Users, Roles)
 * Only Tenant Admin and Platform Admin can access
 * Implements FR7 requirement: Admin access control
 */

import { Navigate } from "react-router-dom";
import { canManageEntities } from "@/lib/access-control";
import { ROUTES } from "@/constants/routes";

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
}

/**
 * Protected route wrapper for admin-only pages
 * Redirects non-admin users to role picker
 */
export function ProtectedAdminRoute({ children }: ProtectedAdminRouteProps) {
  const hasAccess = canManageEntities();

  if (!hasAccess) {
    return <Navigate to={ROUTES.ROLE_PICKER} replace />;
  }

  return <>{children}</>;
}
