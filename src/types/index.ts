/** Identificadores dos quatro testes */
export type TestId = 'reaction' | 'aim' | 'visual' | 'numbers'
 
/** Mapa de recordes: chave = TestId, valor = pontuação numérica */
export type ScoresMap = Partial<Record<TestId, number>>
 
/** Metadados de cada teste exibidos na Home */
export interface TestMeta {
  id: TestId
  title: string
  description: string
  icon: string
  category: string
  scoreUnit: string
}
 
/** Props compartilhadas por todos os componentes de teste */
export interface TestProps {
  onComplete: (score: number) => void
  onBack: () => void
}
 
// ─── Tipos que espelham os DTOs do backend Java ───────────────
 
/** Espelha UserResponse.java */
export interface UserResponse {
  id:        number
  username:  string
  createdAt: string
}
 
/** Espelha SubmitResultResponse.java */
export interface SubmitResultResponse {
  id:           number
  testTypeCode: string
  value:        number
  isNewRecord:  boolean
}
 
/** Espelha PersonalBestResponse.java */
export interface PersonalBestResponse {
  testTypeCode: string
  testTypeName: string
  unit:         string
  bestValue:    number
  achievedAt:   string
}
 
/** Espelha TestResultResponse.java */
export interface TestResultResponse {
  id:           number
  testTypeCode: string
  value:        number
  createdAt:    string
}
