import { useState } from 'react'
import { TeamTable } from '@/components/team/team-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Search } from 'lucide-react'
import { CreateAgentModal } from '@/features/agents/components/CreateAgentModal'

export function TeamPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCompany, setSelectedCompany] = useState('')
  const [selectedProject, setSelectedProject] = useState('')
  const [selectedScore, setSelectedScore] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className="flex flex-col gap-4 py-6 px-5">
      <div className="flex justify-between items-start">
        <h1 className="text-[30px] font-semibold leading-9 tracking-[-0.225px] text-foreground">
          Team
        </h1>
        <Button
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
          onClick={() => setModalOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Add Agent
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="w-[318px] relative">
          <Input
            type="text"
            placeholder="Search member..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-foreground">Company</label>
          <Select value={selectedCompany} onValueChange={setSelectedCompany}>
            <SelectTrigger className="w-[204px]">
              <SelectValue placeholder="Select Company..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="company1">Company 1</SelectItem>
              <SelectItem value="company2">Company 2</SelectItem>
              <SelectItem value="company3">Company 3</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-foreground">Project</label>
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-[204px]">
              <SelectValue placeholder="Select Project..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="project1">Project 1</SelectItem>
              <SelectItem value="project2">Project 2</SelectItem>
              <SelectItem value="project3">Project 3</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-foreground">Score</label>
          <Select value={selectedScore} onValueChange={setSelectedScore}>
            <SelectTrigger className="w-[204px]">
              <SelectValue placeholder="Select Score..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">High (90-100%)</SelectItem>
              <SelectItem value="medium">Medium (70-89%)</SelectItem>
              <SelectItem value="low">Low (0-69%)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="text-base text-muted-foreground leading-7">
        Showing 123 of 456 agents
      </p>

      <TeamTable />

      <CreateAgentModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => {
          setModalOpen(false)
          // Optionally refresh the page data here
        }}
      />
    </div>
  )
}
