import { useState, useEffect, useCallback } from 'react'
import { getHistory } from '../api/apiClient'
import type { TestResultResponse } from '../types'

/**
 * useHistory — carrega o histórico completo de tentativas do usuário.
 * Usado na página de Estatísticas.
 */
export function useHistory(userId: number | null) {
  const [history, setHistory] = useState<TestResultResponse[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError]     = useState<string | null>(null)

  const fetchHistory = useCallback(async () => {
    if (userId === null) return
    setLoading(true)
    setError(null)
    try {
      const data = await getHistory(userId)
      setHistory(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar histórico')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => { fetchHistory() }, [fetchHistory])

  return { history, loading, error, refetch: fetchHistory }
}