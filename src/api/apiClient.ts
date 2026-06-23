import type {
  UserResponse,
  SubmitResultResponse,
  PersonalBestResponse,
  TestResultResponse,
  TestId,
} from '../types'

const BASE_URL = '/api'

// ─── Utilitário interno ───────────────────────────────────────

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`[${response.status}] ${path} — ${text}`)
  }

  return response.json() as Promise<T>
}

// ─── Users ────────────────────────────────────────────────────

/**
 * Cria ou recupera um usuário pelo username.
 * O frontend chama isso na primeira visita e salva o id no localStorage.
 */
export async function createOrGetUser(username: string): Promise<UserResponse> {
  return request<UserResponse>('/users', {
    method: 'POST',
    body: JSON.stringify({ username }),
  })
}

export async function getUserById(id: number): Promise<UserResponse> {
  return request<UserResponse>(`/users/${id}`)
}

// ─── Results ──────────────────────────────────────────────────

/**
 * Envia o resultado de uma tentativa de teste.
 * O backend salva o histórico e atualiza o PersonalBest se for recorde.
 * Retorna { isNewRecord: boolean } para o front poder exibir feedback.
 */
export async function submitResult(
  userId: number,
  testId: TestId,
  value: number,
): Promise<SubmitResultResponse> {
  return request<SubmitResultResponse>('/results', {
    method: 'POST',
    body: JSON.stringify({
      userId,
      testTypeCode: testId.toUpperCase(), // 'reaction' → 'REACTION'
      value,
    }),
  })
}

/**
 * Retorna os recordes pessoais do usuário.
 * Usado para preencher o ScoresMap na Home.
 */
export async function getPersonalBests(userId: number): Promise<PersonalBestResponse[]> {
  return request<PersonalBestResponse[]>(`/users/${userId}/personal-bests`)
}

/**
 * Retorna o histórico completo de tentativas do usuário.
 * Usado na página de Estatísticas.
 */
export async function getHistory(userId: number): Promise<TestResultResponse[]> {
  return request<TestResultResponse[]>(`/users/${userId}/results`)
}