import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { useProfileStore } from "@/store/profileStore";
import {
  Phone,
  Users,
  Building2,
  FolderKanban,
  UserCircle,
  Shield,
} from "lucide-react";

const baseNavigation = [
  { name: "Calls", href: ROUTES.CALLS, icon: Phone },
  { name: "Agents", href: ROUTES.AGENTS, icon: Users },
  { name: "Companies", href: ROUTES.COMPANIES, icon: Building2 },
  { name: "Projects", href: ROUTES.PROJECTS, icon: FolderKanban },
  { name: "Teams", href: ROUTES.TEAMS, icon: Users },
];

const adminNavigation = [
  { name: "Users", href: ROUTES.USERS, icon: UserCircle },
  { name: "Roles", href: ROUTES.ROLES, icon: Shield },
];

export function Sidebar() {
  const location = useLocation();
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  // Check if user has admin access (reactive to profile changes)
  const hasAdminAccess = selectedProfile
    ? ["tenant-admin", "platform-admin"].includes(selectedProfile.id)
    : false;

  // Combine base navigation with admin navigation if user has access
  const navigation = [
    ...baseNavigation,
    ...(hasAdminAccess ? adminNavigation : []),
  ];

  return (
    <aside className="w-64 border-r bg-background p-4">
      <nav className="space-y-1">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
