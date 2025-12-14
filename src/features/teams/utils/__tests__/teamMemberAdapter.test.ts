import { describe, it, expect } from 'vitest'
import { adaptAgentToTeamMemberDetail } from '../teamMemberAdapter'
import type { Agent } from '@/types'

describe('teamMemberAdapter', () => {
  const mockAgent: Agent = {
    id: '1',
    firstname: 'John',
    lastname: 'Doe',
    email: 'john.doe@example.com',
    phone: '123-456-7890',
    role: 'Customer Support Agent',
    company: 'Company A',
    project: ['Project 1', 'Project 2'],
    timezone: 'America/New_York',
    timezoneDisplay: 'EST',
    score: 85,
    trend: 'neutral',
  }

  it('should adapt agent to team member detail with all fields', () => {
    const result = adaptAgentToTeamMemberDetail(mockAgent)

    expect(result.id).toBe('1')
    expect(result.name).toBe('John Doe')
    expect(result.role).toBe('Customer Support Agent')
    expect(result.email).toBe('john.doe@example.com')
    expect(result.phone).toBe('123-456-7890')
    expect(result.location).toBe('EST')
    expect(result.timezone).toBe('EST')
    expect(result.companies).toEqual(['Company A'])
    expect(result.projects).toEqual(['Project 1', 'Project 2'])
    expect(result.score).toBe(85)
  })

  it('should handle missing optional fields with defaults', () => {
    const minimalAgent: Agent = {
      id: '2',
      firstname: 'Jane',
      lastname: '',
      email: '',
      phone: '',
      role: '',
      company: '',
      project: [],
      timezone: '',
      timezoneDisplay: '',
      score: 0,
      trend: 'neutral',
    }

    const result = adaptAgentToTeamMemberDetail(minimalAgent)

    expect(result.name).toBe('Jane')
    expect(result.role).toBe('')
    expect(result.email).toBe('')
    expect(result.phone).toBe('')
    expect(result.location).toBe('')
    expect(result.timezone).toBe('')
    expect(result.companies).toEqual([])
    expect(result.projects).toEqual([])
    expect(result.score).toBe(0)
  })

  it('should return flags as zeros (calculated separately from calls)', () => {
    const result = adaptAgentToTeamMemberDetail(mockAgent)

    expect(result.flags).toEqual({
      good: 0,
      warning: 0,
      critical: 0,
    })
  })

  it('should handle missing firstname or lastname', () => {
    const agentNoFirstname: Agent = {
      ...mockAgent,
      firstname: '',
      lastname: 'Doe',
    }

    const result1 = adaptAgentToTeamMemberDetail(agentNoFirstname)
    expect(result1.name).toBe('Doe')

    const agentNoLastname: Agent = {
      ...mockAgent,
      firstname: 'John',
      lastname: '',
    }

    const result2 = adaptAgentToTeamMemberDetail(agentNoLastname)
    expect(result2.name).toBe('John')

    const agentNoName: Agent = {
      ...mockAgent,
      firstname: '',
      lastname: '',
    }

    const result3 = adaptAgentToTeamMemberDetail(agentNoName)
    expect(result3.name).toBe('Unknown')
  })

  it('should convert company string to array', () => {
    const result = adaptAgentToTeamMemberDetail(mockAgent)
    expect(result.companies).toEqual(['Company A'])

    const agentNoCompany: Agent = {
      ...mockAgent,
      company: '',
    }
    const result2 = adaptAgentToTeamMemberDetail(agentNoCompany)
    expect(result2.companies).toEqual([])
  })

  it('should handle project as array or non-array', () => {
    const agentWithArray: Agent = {
      ...mockAgent,
      project: ['Project 1', 'Project 2'],
    }
    const result1 = adaptAgentToTeamMemberDetail(agentWithArray)
    expect(result1.projects).toEqual(['Project 1', 'Project 2'])

    const agentWithString: Agent = {
      ...mockAgent,
      project: 'Project 1' as never,
    }
    const result2 = adaptAgentToTeamMemberDetail(agentWithString)
    expect(result2.projects).toEqual([])
  })

  it('should use timezoneDisplay over timezone when available', () => {
    const result = adaptAgentToTeamMemberDetail(mockAgent)
    expect(result.timezone).toBe('EST')
    expect(result.location).toBe('EST')

    const agentNoDisplay: Agent = {
      ...mockAgent,
      timezoneDisplay: '',
      timezone: 'America/New_York',
    }
    const result2 = adaptAgentToTeamMemberDetail(agentNoDisplay)
    expect(result2.timezone).toBe('America/New_York')
    expect(result2.location).toBe('America/New_York')
  })

  it('should set supervisor and teamLead as empty strings (not in API)', () => {
    const result = adaptAgentToTeamMemberDetail(mockAgent)
    expect(result.supervisor).toBe('')
    expect(result.teamLead).toBe('')
  })
})







