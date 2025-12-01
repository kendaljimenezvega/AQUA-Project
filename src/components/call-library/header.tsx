import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function CallLibraryHeader() {
  const location = useLocation();

  const navItems = [
    { label: "Call Library", to: "/calls" },
    { label: "Team", to: "/teams" },
    { label: "Companies", to: "/companies" },
    { label: "Analytics", to: "/analytics" },
  ];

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
              (item.to === "/teams" &&
                location.pathname.startsWith("/teams")) ||
              (item.to === "/companies" &&
                location.pathname.startsWith("/companies")) ||
              (item.to === "/analytics" &&
                location.pathname.startsWith("/analytics"));
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`text-sm font-medium transition-colors ${
                  isActive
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
        <ThemeToggle />
        <div className="w-10 h-10 rounded-full bg-[#2563eb] flex items-center justify-center text-white text-sm font-semibold">
          QC
        </div>
      </div>
    </header>
  );
}
