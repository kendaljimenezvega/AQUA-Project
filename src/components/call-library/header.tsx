import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { RoleSelector } from "@/components/call-library/RoleSelector";
import { useProfileStore } from "@/store/profileStore";
import { HealthIndicator } from "@/components/layout/HealthIndicator";

export function CallLibraryHeader() {
  const location = useLocation();
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  // Check if user has admin access (reactive to profile changes)
  const hasAdminAccess = selectedProfile
    ? ["tenant-admin", "platform-admin"].includes(selectedProfile.id)
    : false;

  // Check if user is CSA (Customer Support Agent)
  const isCSA = selectedProfile?.id === "csa";

  const baseNavItems = [
    { label: isCSA ? "My Calls" : "Call Library", to: "/calls" },
    { label: "Team", to: "/team" },
    { label: "Companies", to: "/companies" },
    { label: "Analytics", to: "/analytics" },
  ];

  const adminNavItems = [
    { label: "Users", to: "/users" },
    { label: "Roles", to: "/roles" },
  ];

  // Combine base navigation with admin navigation if user has access
  const navItems = [...baseNavItems, ...(hasAdminAccess ? adminNavItems : [])];

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-background">
      <div className="flex items-center gap-12">
        <Link to="/" className="text-xl font-bold text-foreground">
          AQUA
        </Link>
        <nav className="flex items-center gap-8">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.to ||
              (item.to === "/calls" &&
                location.pathname.startsWith("/calls")) ||
              (item.to === "/team" && location.pathname.startsWith("/team")) ||
              (item.to === "/companies" &&
                location.pathname.startsWith("/companies")) ||
              (item.to === "/analytics" &&
                location.pathname.startsWith("/analytics"));
            const isAdminItem = item.to === "/users" || item.to === "/roles";
            const isActiveForAdmin = isAdminItem
              ? location.pathname === item.to
              : isActive;

            return (
              <Link
                key={item.label}
                to={item.to}
                className={`text-sm font-medium transition-colors ${
                  isActiveForAdmin
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <HealthIndicator />
        <ThemeToggle />
        <RoleSelector />
      </div>
    </header>
  );
}
