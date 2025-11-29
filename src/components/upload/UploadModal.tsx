import { useState } from 'react'
import * as React from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Upload } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UploadModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UploadModal({ open, onOpenChange }: UploadModalProps) {
  const [isDragging, setIsDragging] = useState(false)

  // Debug log
  React.useEffect(() => {
    console.log('UploadModal open state:', open)
  }, [open])

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    // File handling would go here in a real implementation
  }

  const handleFileClick = () => {
    // File input click would go here in a real implementation
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  const handleUpload = () => {
    // Upload functionality would go here in a real implementation
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 gap-0 sm:rounded-lg"
        style={{ width: '712px', maxWidth: '712px' }}
      >
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="text-lg font-semibold text-foreground">
            Upload Audio Files
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-6">
          <div
            className={cn(
              'border-2 border-dashed rounded-lg p-12 flex flex-col items-center justify-center gap-4 cursor-pointer transition-colors min-h-[200px]',
              isDragging
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 bg-background'
            )}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleFileClick}
          >
            <Upload className="h-12 w-12 text-muted-foreground" />
            <div className="text-center space-y-2">
              <p className="text-base font-medium text-foreground">
                Upload Files
              </p>
              <p className="text-sm text-muted-foreground">
                Drag and Drop or click to upload
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="h-10 px-4 bg-white border border-border text-foreground hover:bg-accent hover:text-accent-foreground"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            className="h-10 px-4 bg-slate-900 text-white hover:bg-slate-800"
          >
            Upload
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

