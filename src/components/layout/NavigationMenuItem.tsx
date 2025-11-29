import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface NavigationMenuItemProps {
  to: string
  children: React.ReactNode
  className?: string
}

export function NavigationMenuItem({
  to,
  children,
  className,
}: NavigationMenuItemProps) {
  return (
    <Link
      to={to}
      className={cn(
        'flex items-center justify-between rounded-[6px] border border-[#E2E8F0] bg-white shadow-[0_4px_6px_rgba(0,0,0,0.09)] transition-all hover:shadow-[0_6px_8px_rgba(0,0,0,0.12)]',
        className
      )}
      style={{
        width: '482.67px',
        height: '96px',
        padding: '24px',
      }}
    >
      {children}
    </Link>
  )
}

