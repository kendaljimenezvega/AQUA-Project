import { useState } from 'react'
import { StatsCards } from '@/components/call-library/stats-cards'
import { FiltersBar } from '@/components/call-library/filters-bar'
import { CallsTable } from '@/components/call-library/calls-table'
import { Pagination } from '@/components/call-library/pagination'
import { Button } from '@/components/ui/button'
import { UploadModal } from '@/components/upload/UploadModal'
import { Upload } from 'lucide-react'

export function CallLibrary() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)

  const handleUploadClick = () => {
    console.log('Upload button clicked, opening modal')
    setIsUploadModalOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Call Library</h1>
        <Button
          type="button"
          onClick={handleUploadClick}
          className="bg-slate-900 text-white hover:bg-slate-800 rounded-md px-4 py-2 h-10 gap-2"
        >
          <Upload className="h-4 w-4" />
          Upload new file
        </Button>
      </div>

      <UploadModal
        open={isUploadModalOpen}
        onOpenChange={setIsUploadModalOpen}
      />

      <StatsCards />

      <FiltersBar />

      <div className="text-sm text-muted-foreground mb-4">
        Showing 123 records
      </div>

      <CallsTable />

      <Pagination />
    </div>
  )
}

