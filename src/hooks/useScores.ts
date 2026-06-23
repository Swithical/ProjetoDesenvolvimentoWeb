import { useState, useEffect, useCallback } from 'react'
import { getPersonalBests } from '../api/apiClient'
import type { ScoresMap, TestId } from '../types'

/**
 * useScores — carrega e mantém os recordes do usuário sincronizados com o backend.
 *
 * Converte a lista de PersonalBestResponse do backend em um ScoresMap
 * { reaction: 215, aim: 340, ... } que a Home e os TestCards consomem.
 */
export function useScores(userId: number | null) {
  const [scores, setScores]   = useState<ScoresMap>({})
  const [loading, setLoading] = useState<boolean>(false)

  const fetchScores = useCallback(async () => {
    if (userId === null) return
    setLoading(true)
    try {
      const bests = await getPersonalBests(userId)
      const map: ScoresMap = {}

      bests.forEach((pb) => {
        const key = pb.testTypeCode.toLowerCase() as TestId
        map[key] = pb.bestValue
      })

      setScores(map)
    } catch {
      // Em caso de erro, mantém os scores anteriores (se houver) e não bloqueia a UI
    } finally {
      setLoading(false)
    }
  }, [userId])

  // Carrega os scores ao montar e sempre que userId mudar
  useEffect(() => { fetchScores() }, [fetchScores])

  return { scores, setScores, fetchScores, loading }
}