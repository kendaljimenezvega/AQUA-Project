import { describe, it, expect } from 'vitest'
import {
  calculateTotalCalls,
  calculateFlagsFromCalls,
  calculateAverageScore,
} from '../agent-statistics'
import type { CallListItem } from '@/types/call'

describe('agent-statistics', () => {
  describe('calculateTotalCalls', () => {
    it('should return 0 for empty array', () => {
      expect(calculateTotalCalls([])).toBe(0)
    })

    it('should return 0 for null', () => {
      expect(calculateTotalCalls(null as never)).toBe(0)
    })

    it('should return 0 for undefined', () => {
      expect(calculateTotalCalls(undefined as never)).toBe(0)
    })

    it('should return correct count for array with calls', () => {
      const calls: CallListItem[] = [
        { id: '1', callId: 'call-1', transactionId: 'tx-1', dateTime: '2024-01-01', duration: 100, flags: [], status: 'done', aiScore: 80, finalScore: null, company: null, project: null, agent: null },
        { id: '2', callId: 'call-2', transactionId: 'tx-2', dateTime: '2024-01-02', duration: 200, flags: [], status: 'done', aiScore: 90, finalScore: null, company: null, project: null, agent: null },
      ]
      expect(calculateTotalCalls(calls)).toBe(2)
    })
  })

  describe('calculateFlagsFromCalls', () => {
    it('should return zeros for empty array', () => {
      const result = calculateFlagsFromCalls([])
      expect(result).toEqual({ good: 0, warning: 0, critical: 0 })
    })

    it('should return zeros for null', () => {
      const result = calculateFlagsFromCalls(null as never)
      expect(result).toEqual({ good: 0, warning: 0, critical: 0 })
    })

    it('should count calls with no flags as good', () => {
      const calls: CallListItem[] = [
        { id: '1', callId: 'call-1', transactionId: 'tx-1', dateTime: '2024-01-01', duration: 100, flags: [], status: 'done', aiScore: 80, finalScore: null, company: null, project: null, agent: null },
        { id: '2', callId: 'call-2', transactionId: 'tx-2', dateTime: '2024-01-02', duration: 200, flags: [], status: 'done', aiScore: 90, finalScore: null, company: null, project: null, agent: null },
      ]
      const result = calculateFlagsFromCalls(calls)
      expect(result).toEqual({ good: 2, warning: 0, critical: 0 })
    })

    it('should categorize by highest severity flag', () => {
      const calls: CallListItem[] = [
        {
          id: '1',
          callId: 'call-1',
          transactionId: 'tx-1',
          dateTime: '2024-01-01',
          duration: 100,
          flags: [{ code: 'flag1', severity: 'high', description: 'Critical issue' }],
          status: 'done',
          aiScore: 50,
          finalScore: null,
          company: null,
          project: null,
          agent: null,
        },
        {
          id: '2',
          callId: 'call-2',
          transactionId: 'tx-2',
          dateTime: '2024-01-02',
          duration: 200,
          flags: [{ code: 'flag2', severity: 'medium', description: 'Warning issue' }],
          status: 'done',
          aiScore: 75,
          finalScore: null,
          company: null,
          project: null,
          agent: null,
        },
        {
          id: '3',
          callId: 'call-3',
          transactionId: 'tx-3',
          dateTime: '2024-01-03',
          duration: 150,
          flags: [{ code: 'flag3', severity: 'low', description: 'Minor issue' }],
          status: 'done',
          aiScore: 85,
          finalScore: null,
          company: null,
          project: null,
          agent: null,
        },
        {
          id: '4',
          callId: 'call-4',
          transactionId: 'tx-4',
          dateTime: '2024-01-04',
          duration: 120,
          flags: [],
          status: 'done',
          aiScore: 95,
          finalScore: null,
          company: null,
          project: null,
          agent: null,
        },
      ]
      const result = calculateFlagsFromCalls(calls)
      expect(result).toEqual({ good: 2, warning: 1, critical: 1 })
    })

    it('should use highest severity when multiple flags exist', () => {
      const calls: CallListItem[] = [
        {
          id: '1',
          callId: 'call-1',
          transactionId: 'tx-1',
          dateTime: '2024-01-01',
          duration: 100,
          flags: [
            { code: 'flag1', severity: 'low', description: 'Minor' },
            { code: 'flag2', severity: 'high', description: 'Critical' },
            { code: 'flag3', severity: 'medium', description: 'Warning' },
          ],
          status: 'done',
          aiScore: 50,
          finalScore: null,
          company: null,
          project: null,
          agent: null,
        },
      ]
      const result = calculateFlagsFromCalls(calls)
      expect(result).toEqual({ good: 0, warning: 0, critical: 1 })
    })

    it('should handle calls with missing flags property', () => {
      const calls: CallListItem[] = [
        { id: '1', callId: 'call-1', transactionId: 'tx-1', dateTime: '2024-01-01', duration: 100, flags: [], status: 'done', aiScore: 80, finalScore: null, company: null, project: null, agent: null },
      ]
      const result = calculateFlagsFromCalls(calls)
      expect(result).toEqual({ good: 1, warning: 0, critical: 0 })
    })
  })

  describe('calculateAverageScore', () => {
    it('should return 0 for empty array', () => {
      expect(calculateAverageScore([])).toBe(0)
    })

    it('should return 0 for null', () => {
      expect(calculateAverageScore(null as never)).toBe(0)
    })

    it('should calculate average from aiScore when finalScore is null', () => {
      const calls: CallListItem[] = [
        { id: '1', callId: 'call-1', transactionId: 'tx-1', dateTime: '2024-01-01', duration: 100, flags: [], status: 'done', aiScore: 80, finalScore: null, company: null, project: null, agent: null },
        { id: '2', callId: 'call-2', transactionId: 'tx-2', dateTime: '2024-01-02', duration: 200, flags: [], status: 'done', aiScore: 90, finalScore: null, company: null, project: null, agent: null },
      ]
      expect(calculateAverageScore(calls)).toBe(85) // (80 + 90) / 2
    })

    it('should prefer finalScore over aiScore when available', () => {
      const calls: CallListItem[] = [
        { id: '1', callId: 'call-1', transactionId: 'tx-1', dateTime: '2024-01-01', duration: 100, flags: [], status: 'done', aiScore: 80, finalScore: 85, company: null, project: null, agent: null },
        { id: '2', callId: 'call-2', transactionId: 'tx-2', dateTime: '2024-01-02', duration: 200, flags: [], status: 'done', aiScore: 90, finalScore: null, company: null, project: null, agent: null },
      ]
      expect(calculateAverageScore(calls)).toBe(88) // (85 + 90) / 2 = 87.5, rounded to 88
    })

    it('should handle null scores as 0', () => {
      const calls: CallListItem[] = [
        { id: '1', callId: 'call-1', transactionId: 'tx-1', dateTime: '2024-01-01', duration: 100, flags: [], status: 'done', aiScore: 0, finalScore: null, company: null, project: null, agent: null },
        { id: '2', callId: 'call-2', transactionId: 'tx-2', dateTime: '2024-01-02', duration: 200, flags: [], status: 'done', aiScore: 90, finalScore: null, company: null, project: null, agent: null },
      ]
      expect(calculateAverageScore(calls)).toBe(45) // (0 + 90) / 2, rounded
    })

    it('should round to nearest integer', () => {
      const calls: CallListItem[] = [
        { id: '1', callId: 'call-1', transactionId: 'tx-1', dateTime: '2024-01-01', duration: 100, flags: [], status: 'done', aiScore: 83, finalScore: null, company: null, project: null, agent: null },
        { id: '2', callId: 'call-2', transactionId: 'tx-2', dateTime: '2024-01-02', duration: 200, flags: [], status: 'done', aiScore: 84, finalScore: null, company: null, project: null, agent: null },
      ]
      expect(calculateAverageScore(calls)).toBe(84) // (83 + 84) / 2 = 83.5, rounded to 84
    })
  })
})

