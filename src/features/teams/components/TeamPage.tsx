import { useState } from 'react'
import { TeamTable } from '@/components/team/team-table'
import { Button } from '@/components/ui/button'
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
    <div className="flex flex-col items-start space-y-6 bg-background min-h-screen">
      {/* Header Section */}
      <div className="space-y-4 self-stretch">
        <div className="flex justify-between items-start self-stretch">
          <h1 className="text-foreground font-inter text-[30px] font-semibold leading-9 tracking-[-0.225px]">
            Team
          </h1>
          <Button
            className="px-4 py-2 bg-slate-900 rounded-md flex justify-center items-center gap-2 hover:bg-slate-800"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-4 w-4 text-white" />
            <span className="text-white text-sm font-medium font-['Inter'] leading-6">
              Add Agent
            </span>
          </Button>
        </div>

        {/* Search and Filters */}
      <div className="self-stretch flex justify-start items-center gap-4">
        <div className="w-80 flex justify-between items-start">
          <div className="flex-1 px-3 py-2 bg-white rounded-md outline outline-1 outline-slate-300 flex justify-between items-center">
            <input
              type="text"
              placeholder="Search member..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 border-0 outline-0 bg-transparent text-slate-900 text-sm font-normal font-['Inter'] leading-5 placeholder:text-slate-900 focus-visible:ring-0 focus-visible:outline-0"
            />
            <Search className="w-4 h-4 opacity-50 flex-shrink-0" />
          </div>
        </div>

        <div className="flex justify-start items-center gap-2">
          <div className="text-slate-900 text-sm font-medium font-['Inter'] leading-5">
            Company
          </div>
          <Select value={selectedCompany} onValueChange={setSelectedCompany}>
            <SelectTrigger className="w-52 px-3 py-2 bg-white rounded-md outline outline-1 outline-offset-[-1px] outline-slate-300 border-0 h-auto font-['Inter'] text-sm font-normal leading-6">
              <SelectValue placeholder="Select Company..." />
            </SelectTrigger>
            <SelectContent className="font-['Inter']">
              <SelectItem value="company1" className="font-['Inter'] text-sm">Company 1</SelectItem>
              <SelectItem value="company2" className="font-['Inter'] text-sm">Company 2</SelectItem>
              <SelectItem value="company3" className="font-['Inter'] text-sm">Company 3</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-start items-center gap-2">
          <div className="text-slate-900 text-sm font-medium font-['Inter'] leading-5">
            Project
          </div>
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-52 px-3 py-2 bg-white rounded-md outline outline-1 outline-offset-[-1px] outline-slate-300 border-0 h-auto font-['Inter'] text-sm font-normal leading-6">
              <SelectValue placeholder="Select Project..." />
            </SelectTrigger>
            <SelectContent className="font-['Inter']">
              <SelectItem value="project1" className="font-['Inter'] text-sm">Project 1</SelectItem>
              <SelectItem value="project2" className="font-['Inter'] text-sm">Project 2</SelectItem>
              <SelectItem value="project3" className="font-['Inter'] text-sm">Project 3</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-start items-center gap-2">
          <div className="text-slate-900 text-sm font-medium font-['Inter'] leading-5">
            Score
          </div>
          <Select value={selectedScore} onValueChange={setSelectedScore}>
            <SelectTrigger className="w-52 px-3 py-2 bg-white rounded-md outline outline-1 outline-offset-[-1px] outline-slate-300 border-0 h-auto font-['Inter'] text-sm font-normal leading-6">
              <SelectValue placeholder="Select Score..." />
            </SelectTrigger>
            <SelectContent className="font-['Inter']">
              <SelectItem value="high" className="font-['Inter'] text-sm">High (90-100%)</SelectItem>
              <SelectItem value="medium" className="font-['Inter'] text-sm">Medium (70-89%)</SelectItem>
              <SelectItem value="low" className="font-['Inter'] text-sm">Low (0-69%)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      </div>

      {/* Agent Count */}
      <div className="self-stretch text-primary text-base font-normal font-['Inter'] leading-7">
        Showing 123 of 456 agents
      </div>

      {/* Table */}
      <TeamTable />

      {/* Create Agent Modal */}
      <CreateAgentModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => {
          setModalOpen(false)
        }}
      />
    </div>
  )
}
