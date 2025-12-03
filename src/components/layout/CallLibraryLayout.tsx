import { Outlet } from 'react-router-dom'
import { CallLibraryHeader } from '@/components/call-library/header'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'

export function CallLibraryLayout() {
  return (
    <ErrorBoundary>
      <div className="flex h-screen flex-col">
        <CallLibraryHeader />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </ErrorBoundary>
  )
}





