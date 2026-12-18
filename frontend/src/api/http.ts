// 토큰 보관(localStorage)과 크롬 확장과의 공유는 tokenStore.ts에 있음
import { clearTokens, getAccessToken, getRefreshToken, pullFromExtension, setTokens } from './tokenStore'
export { clearTokens, setTokens }

// 백엔드 서버 주소 (Spring Boot)
// 서버 주소는 public/config.js 에서 읽음 (배포할 때 그 파일만 교체)
export const BASE_URL = window.APP_CONFIG.API_URL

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
    // 이 요청을 보내는 사이에 다른 요청이 토큰을 이미 바꿨다면(재발급, 확장에서 받아 옴) 새 토큰으로 다시 시도
    if (getAccessToken() !== token && getAccessToken()) {
      return request(path, init, true)
    }
    // 재발급이 안 되면, 확장이 이미 더 새 토큰을 받아 뒀는지 확인해서 그 토큰으로 다시 시도
    if ((await refreshTokens()) || (await pullFromExtension()) || (getAccessToken() !== token && getAccessToken())) {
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
