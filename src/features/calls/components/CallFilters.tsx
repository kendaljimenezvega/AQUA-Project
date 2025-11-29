import { useState } from 'react'
import { useCallStore } from '@/store/useCallStore'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function CallFilters() {
  const { filters, updateFilter, resetFilters } = useCallStore()
  const [localFilters, setLocalFilters] = useState({
    transactionId: filters.transactionId || '',
    fileExtension: filters.fileExtension || '',
    companyId: filters.companyId?.toString() || '',
    projectId: filters.projectId?.toString() || '',
  })

  const handleChange = (key: string, value: string) => {
    setLocalFilters((prev) => ({ ...prev, [key]: value }))
  }

  const handleApply = () => {
    updateFilter('transactionId', localFilters.transactionId || undefined)
    updateFilter('fileExtension', localFilters.fileExtension || undefined)
    updateFilter(
      'companyId',
      localFilters.companyId ? parseInt(localFilters.companyId) : undefined
    )
    updateFilter(
      'projectId',
      localFilters.projectId ? parseInt(localFilters.projectId) : undefined
    )
  }

  const handleReset = () => {
    setLocalFilters({
      transactionId: '',
      fileExtension: '',
      companyId: '',
      projectId: '',
    })
    resetFilters()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Transaction ID
            </label>
            <Input
              value={localFilters.transactionId}
              onChange={(e) => handleChange('transactionId', e.target.value)}
              placeholder="Enter transaction ID"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">
              File Extension
            </label>
            <Input
              value={localFilters.fileExtension}
              onChange={(e) => handleChange('fileExtension', e.target.value)}
              placeholder=".mp3"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Company ID</label>
            <Input
              type="number"
              value={localFilters.companyId}
              onChange={(e) => handleChange('companyId', e.target.value)}
              placeholder="Company ID"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Project ID</label>
            <Input
              type="number"
              value={localFilters.projectId}
              onChange={(e) => handleChange('projectId', e.target.value)}
              placeholder="Project ID"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleApply}>Apply Filters</Button>
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

