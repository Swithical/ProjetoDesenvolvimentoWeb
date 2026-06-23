import { useState, useEffect } from 'react'
import { createOrGetUser } from '../api/apiClient'
import type { UserResponse } from '../types'
 
const STORAGE_KEY = 'benchlab_user_id'
 
/**
 * useUser — gerencia a identidade do usuário persistida no localStorage.
 *
 * Fluxo:
 *  1) Checa se já existe um userId salvo no localStorage
 *  2) Se sim, usa direto (sem nova chamada ao backend)
 *  3) Se não, gera um username aleatório, cria o usuário no backend
 *     e salva o id retornado no localStorage para as próximas visitas
 */
export function useUser() {
  const [user, setUser]       = useState<UserResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError]     = useState<string | null>(null)
 
  useEffect(() => {
    async function init() {
      try {
        const storedId = localStorage.getItem(STORAGE_KEY)
 
        if (storedId) {
          // Já visitou antes — reconstrói o objeto básico de usuário sem
          // precisar de GET /users/{id}, pois o id é suficiente para
          // todas as chamadas de resultado/personal-bests.
          setUser({ id: Number(storedId), username: '', createdAt: '' })
        } else {
          // Primeira visita — cria um usuário com username aleatório
          const username = `player_${Math.random().toString(36).slice(2, 8)}`
          const created  = await createOrGetUser(username)
          localStorage.setItem(STORAGE_KEY, String(created.id))
          setUser(created)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao conectar ao servidor')
      } finally {
        setLoading(false)
      }
    }
 
    init()
  }, [])
 
  return { user, loading, error }
}
 
