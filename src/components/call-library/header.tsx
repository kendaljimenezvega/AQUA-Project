import { Link } from "react-router-dom";

export function CallLibraryHeader() {
  const navItems = [
    { label: "Call Library", to: "/calls", active: true },
    { label: "Team", to: "/teams", active: false },
    { label: "Companies", to: "/companies", active: false },
    { label: "Analytics", to: "/analytics", active: false },
  ];

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-background">
      <div className="flex items-center gap-12">
        <Link to="/" className="text-xl font-bold text-foreground">
          AQUA
        </Link>
        <nav className="flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`text-sm font-medium transition-colors ${
                item.active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-[#2563eb] flex items-center justify-center text-white text-sm font-semibold">
          QC
        </div>
      </div>
    </header>
  );
}
