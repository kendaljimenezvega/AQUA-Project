import { useState, useEffect, useMemo } from 'react'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { AlertCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getAgents } from '@/api/agents'
import { getCompanies } from '@/api/companies'
import { getProjects } from '@/api/projects'
import { handleApiError } from '@/api/client'
import type { Agent, Company, Project } from '@/types'

export interface MetadataValues {
  agentId: string | null
  companyId: string | null
  projectId: string | null
}

interface MetadataSelectorProps {
  values: MetadataValues
  onChange: (values: MetadataValues) => void
  errors?: {
    agentId?: string
    companyId?: string
    projectId?: string
  }
  className?: string
}

interface LoadingState {
  agents: boolean
  companies: boolean
  projects: boolean
}

interface ErrorState {
  agents: string | null
  companies: string | null
  projects: string | null
}

export function MetadataSelector({
  values,
  onChange,
  errors,
  className,
}: MetadataSelectorProps) {
  const [agents, setAgents] = useState<Agent[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState<LoadingState>({
    agents: false,
    companies: false,
    projects: false,
  })
  const [apiErrors, setApiErrors] = useState<ErrorState>({
    agents: null,
    companies: null,
    projects: null,
  })
  const [searchTerms, setSearchTerms] = useState({
    agent: '',
    company: '',
    project: '',
  })

  // Fetch metadata on mount
  useEffect(() => {
    const fetchMetadata = async () => {
      // Fetch agents
      setLoading((prev) => ({ ...prev, agents: true }))
      setApiErrors((prev) => ({ ...prev, agents: null }))
      try {
        const agentsData = await getAgents()
        setAgents(Array.isArray(agentsData) ? agentsData : [])
      } catch (err) {
        const apiError = handleApiError(err)
        setApiErrors((prev) => ({
          ...prev,
          agents: apiError.message || 'Unable to load agents list. Please try again.',
        }))
      } finally {
        setLoading((prev) => ({ ...prev, agents: false }))
      }

      // Fetch companies
      setLoading((prev) => ({ ...prev, companies: true }))
      setApiErrors((prev) => ({ ...prev, companies: null }))
      try {
        const companiesData = await getCompanies()
        setCompanies(Array.isArray(companiesData) ? companiesData : [])
      } catch (err) {
        const apiError = handleApiError(err)
        setApiErrors((prev) => ({
          ...prev,
          companies: apiError.message || 'Unable to load companies list. Please try again.',
        }))
      } finally {
        setLoading((prev) => ({ ...prev, companies: false }))
      }

      // Fetch projects
      setLoading((prev) => ({ ...prev, projects: true }))
      setApiErrors((prev) => ({ ...prev, projects: null }))
      try {
        const projectsData = await getProjects()
        setProjects(Array.isArray(projectsData) ? projectsData : [])
      } catch (err) {
        const apiError = handleApiError(err)
        setApiErrors((prev) => ({
          ...prev,
          projects: apiError.message || 'Unable to load projects list. Please try again.',
        }))
      } finally {
        setLoading((prev) => ({ ...prev, projects: false }))
      }
    }

    fetchMetadata()
  }, [])

  // Filter agents by search term
  const filteredAgents = useMemo(() => {
    if (!searchTerms.agent) return agents
    const search = searchTerms.agent.toLowerCase()
    return agents.filter(
      (agent) =>
        `${agent.firstname} ${agent.lastname}`.toLowerCase().includes(search) ||
        agent.email.toLowerCase().includes(search)
    )
  }, [agents, searchTerms.agent])

  // Filter companies by search term
  const filteredCompanies = useMemo(() => {
    if (!searchTerms.company) return companies
    const search = searchTerms.company.toLowerCase()
    return companies.filter((company) =>
      company.name.toLowerCase().includes(search)
    )
  }, [companies, searchTerms.company])

  // Filter projects by search term (and optionally by company if applicable)
  const filteredProjects = useMemo(() => {
    let filtered = projects
    if (searchTerms.project) {
      const search = searchTerms.project.toLowerCase()
      filtered = filtered.filter((project) =>
        project.name.toLowerCase().includes(search)
      )
    }
    // TODO: If projects have companyId, filter by selected company
    // if (values.companyId) {
    //   filtered = filtered.filter((project) => project.companyId === values.companyId)
    // }
    return filtered
  }, [projects, searchTerms.project, values.companyId])

  const handleAgentChange = (agentId: string) => {
    onChange({ ...values, agentId })
    setSearchTerms((prev) => ({ ...prev, agent: '' }))
  }

  const handleCompanyChange = (companyId: string) => {
    onChange({ ...values, companyId, projectId: null }) // Reset project when company changes
    setSearchTerms((prev) => ({ ...prev, company: '' }))
  }

  const handleProjectChange = (projectId: string) => {
    onChange({ ...values, projectId })
    setSearchTerms((prev) => ({ ...prev, project: '' }))
  }

  const getAgentDisplayName = (agent: Agent) => {
    return `${agent.firstname} ${agent.lastname}`
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-foreground">
          Upload Metadata (Required)
        </h3>
      </div>

      {/* Agent Selector */}
      <div className="space-y-2">
        <Label htmlFor="agent-select" className="text-sm font-medium">
          Agent <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <Select
            value={values.agentId || ''}
            onValueChange={handleAgentChange}
            disabled={loading.agents || !!apiErrors.agents}
          >
            <SelectTrigger
              id="agent-select"
              className={cn(
                errors?.agentId && 'border-destructive',
                'w-full'
              )}
              aria-required="true"
              aria-invalid={!!errors?.agentId}
              aria-describedby={errors?.agentId ? 'agent-error' : undefined}
            >
              <SelectValue placeholder="Select Agent" />
            </SelectTrigger>
            <SelectContent>
              {loading.agents ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              ) : apiErrors.agents ? (
                <div className="flex items-center gap-2 p-4 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span>{apiErrors.agents}</span>
                </div>
              ) : filteredAgents.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground">
                  {searchTerms.agent ? 'No agents found' : 'No agents available'}
                </div>
              ) : (
                <>
                  <div className="p-2 border-b">
                    <Input
                      placeholder="Search agents..."
                      value={searchTerms.agent}
                      onChange={(e) =>
                        setSearchTerms((prev) => ({ ...prev, agent: e.target.value }))
                      }
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                      className="h-8"
                    />
                  </div>
                  {filteredAgents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      {getAgentDisplayName(agent)}
                    </SelectItem>
                  ))}
                </>
              )}
            </SelectContent>
          </Select>
          {errors?.agentId && (
            <p
              id="agent-error"
              className="mt-1 text-sm text-destructive"
              role="alert"
            >
              {errors.agentId}
            </p>
          )}
        </div>
      </div>

      {/* Company Selector */}
      <div className="space-y-2">
        <Label htmlFor="company-select" className="text-sm font-medium">
          Company <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <Select
            value={values.companyId || ''}
            onValueChange={handleCompanyChange}
            disabled={loading.companies || !!apiErrors.companies}
          >
            <SelectTrigger
              id="company-select"
              className={cn(
                errors?.companyId && 'border-destructive',
                'w-full'
              )}
              aria-required="true"
              aria-invalid={!!errors?.companyId}
              aria-describedby={errors?.companyId ? 'company-error' : undefined}
            >
              <SelectValue placeholder="Select Company" />
            </SelectTrigger>
            <SelectContent>
              {loading.companies ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              ) : apiErrors.companies ? (
                <div className="flex items-center gap-2 p-4 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span>{apiErrors.companies}</span>
                </div>
              ) : filteredCompanies.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground">
                  {searchTerms.company ? 'No companies found' : 'No companies available'}
                </div>
              ) : (
                <>
                  <div className="p-2 border-b">
                    <Input
                      placeholder="Search companies..."
                      value={searchTerms.company}
                      onChange={(e) =>
                        setSearchTerms((prev) => ({ ...prev, company: e.target.value }))
                      }
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                      className="h-8"
                    />
                  </div>
                  {filteredCompanies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </>
              )}
            </SelectContent>
          </Select>
          {errors?.companyId && (
            <p
              id="company-error"
              className="mt-1 text-sm text-destructive"
              role="alert"
            >
              {errors.companyId}
            </p>
          )}
        </div>
      </div>

      {/* Project Selector */}
      <div className="space-y-2">
        <Label htmlFor="project-select" className="text-sm font-medium">
          Project <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <Select
            value={values.projectId || ''}
            onValueChange={handleProjectChange}
            disabled={loading.projects || !!apiErrors.projects}
          >
            <SelectTrigger
              id="project-select"
              className={cn(
                errors?.projectId && 'border-destructive',
                'w-full'
              )}
              aria-required="true"
              aria-invalid={!!errors?.projectId}
              aria-describedby={errors?.projectId ? 'project-error' : undefined}
            >
              <SelectValue placeholder="Select Project" />
            </SelectTrigger>
            <SelectContent>
              {loading.projects ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              ) : apiErrors.projects ? (
                <div className="flex items-center gap-2 p-4 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span>{apiErrors.projects}</span>
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground">
                  {searchTerms.project ? 'No projects found' : 'No projects available'}
                </div>
              ) : (
                <>
                  <div className="p-2 border-b">
                    <Input
                      placeholder="Search projects..."
                      value={searchTerms.project}
                      onChange={(e) =>
                        setSearchTerms((prev) => ({ ...prev, project: e.target.value }))
                      }
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                      className="h-8"
                    />
                  </div>
                  {filteredProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </>
              )}
            </SelectContent>
          </Select>
          {errors?.projectId && (
            <p
              id="project-error"
              className="mt-1 text-sm text-destructive"
              role="alert"
            >
              {errors.projectId}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}


