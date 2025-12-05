import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/utils'
import {
  Phone,
  Users,
  Building2,
  FolderKanban,
  UserCircle,
  Shield,
} from 'lucide-react'

const navigation = [
  { name: 'Calls', href: ROUTES.CALLS, icon: Phone },
  { name: 'Agents', href: ROUTES.AGENTS, icon: Users },
  { name: 'Companies', href: ROUTES.COMPANIES, icon: Building2 },
  { name: 'Projects', href: ROUTES.PROJECTS, icon: FolderKanban },
  { name: 'Teams', href: ROUTES.TEAMS, icon: Users },
  { name: 'Users', href: ROUTES.USERS, icon: UserCircle },
  { name: 'Roles', href: ROUTES.ROLES, icon: Shield },
]

export function Sidebar() {
  const location = useLocation()

  return (
    <aside className="w-64 border-r bg-background p-4">
      <nav className="space-y-1">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href
          const Icon = item.icon

          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

