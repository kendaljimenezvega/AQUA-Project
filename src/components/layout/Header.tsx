import { Link } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import { Button } from '@/components/ui/button'
import { useNotificationStore } from '@/store'
import { Bell } from 'lucide-react'
import { NavigationMenuItem } from './NavigationMenuItem'

export function Header() {
  const { unreadCount } = useNotificationStore()

  return (
    <header className="border-b bg-background">
      <div className="container flex min-h-24 items-center justify-between gap-6 px-4 py-4">
        <div className="flex items-center gap-6">
          <Link to={ROUTES.HOME} className="text-xl font-bold">
            AQUA MVP
          </Link>
          <nav className="flex items-center gap-4">
            <NavigationMenuItem to={ROUTES.DASHBOARD}>
              <span className="text-sm font-medium text-foreground">
                Dashboard
              </span>
            </NavigationMenuItem>
            <NavigationMenuItem to={ROUTES.CALLS}>
              <span className="text-sm font-medium text-foreground">
                Call Library
              </span>
            </NavigationMenuItem>
            <NavigationMenuItem to={ROUTES.UPLOAD}>
              <span className="text-sm font-medium text-foreground">
                Upload
              </span>
            </NavigationMenuItem>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}

