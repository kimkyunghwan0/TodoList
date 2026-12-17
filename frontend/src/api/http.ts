// 백엔드 서버 주소 (Spring Boot)
export const BASE_URL = 'http://localhost:8080'

// 두 토큰을 브라우저 localStorage에 보관: 새로고침해도 로그인이 유지됨
// - 액세스 토큰: API 호출 때마다 헤더에 실어 보냄 (수명 짧음)
// - 리프레시 토큰: 액세스 토큰이 만료됐을 때 새로 받는 용도 (수명 김)
// (주의: localStorage는 XSS 공격 시 읽힐 수 있어서, 실서비스에서는 보관 방식을 따로 설계해야 함)
const ACCESS_KEY = 'todo_access_token'
const REFRESH_KEY = 'todo_refresh_token'
export const getAccessToken = () => localStorage.getItem(ACCESS_KEY)
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY)
export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem(ACCESS_KEY, access)
  localStorage.setItem(REFRESH_KEY, refresh)
}
export const clearTokens = () => {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

// 서버가 오류 응답(401, 404 등)을 준 경우의 예외. status로 종류를 구분한다.
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// 액세스 토큰 재발급: 성공하면 새 두 토큰을 저장하고 true
// 여러 요청이 동시에 401을 받아도 재발급은 한 번만 하도록 진행 중인 요청을 공유함
let refreshing: Promise<boolean> | null = null

function refreshTokens(): Promise<boolean> {
  refreshing ??= (async () => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return false
    try {
      const res = await fetch(`${BASE_URL}/user/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })
      if (!res.ok) return false
      const data: { accessToken: string; refreshToken: string } = await res.json()
      setTokens(data.accessToken, data.refreshToken)
      return true
    } catch {
      return false
    }
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

// 로그인/가입/재발급 요청은 401이 "토큰 만료"가 아니라 "실패"를 뜻하므로 재발급을 시도하지 않음
const NO_REFRESH_PATHS = ['/user/login', '/user/signup', '/user/refresh']

// 모든 API 호출이 거치는 공통 함수
// - 액세스 토큰이 있으면 Authorization: Bearer <토큰> 헤더를 붙여 보냄
// - 401이 오면 리프레시 토큰으로 재발급을 시도하고, 성공하면 원래 요청을 한 번 다시 보냄
// - fetch는 404/500 같은 오류 응답도 "성공"으로 취급하므로 직접 검사해서 예외로 바꿈
export async function request(path: string, init?: RequestInit, retried = false): Promise<Response> {
  const headers = new Headers(init?.headers)
  const token = getAccessToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers })

  if (res.status === 401 && !retried && !NO_REFRESH_PATHS.includes(path)) {
    if (await refreshTokens()) {
      return request(path, init, true)
    }
    clearTokens()   // 재발급도 실패: 완전히 만료되었으므로 다시 로그인해야 함
  }

  if (!res.ok) {
    let message = `HTTP ${res.status}`
    try {
      // 서버가 {"message": "..."} 형태로 이유를 알려 주면 그 문장을 사용
      const body: { message?: string } = await res.json()
      if (body.message) message = body.message
    } catch {
      // 본문이 비어 있거나 JSON이 아니면 기본 메시지를 사용
    }
    throw new ApiError(res.status, message)
  }
  return res
}

// JSON 본문을 담아 보내는 요청 설정을 만드는 도우미
export const jsonRequest = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})
