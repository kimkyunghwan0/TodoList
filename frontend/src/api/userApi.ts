import type { Credentials, LoginResponse, SignupInput, User } from '../types/user'
import { clearTokens, jsonRequest, request, setTokens } from './http'

// POST /user/signup
export async function signup(input: SignupInput): Promise<User> {
  const res = await request('/user/signup', jsonRequest('POST', input))
  return res.json()
}

// POST /user/login  (성공하면 받은 두 토큰을 저장하고, 이후 요청에 액세스 토큰이 자동으로 붙음)
export async function login(input: Credentials): Promise<User> {
  const res = await request('/user/login', jsonRequest('POST', input))
  const { accessToken, refreshToken, userId, userName }: LoginResponse = await res.json()
  setTokens(accessToken, refreshToken)
  return { userId, userName }
}

// POST /user/logout: 서버에 저장된 리프레시 토큰을 지운 뒤 브라우저의 토큰도 삭제
export async function logout(): Promise<void> {
  try {
    await request('/user/logout', { method: 'POST' })
  } catch {
    // 서버 호출이 실패해도 브라우저에서는 로그아웃 처리
  } finally {
    clearTokens()
  }
}

// GET /user/me  (토큰이 없거나 재발급까지 실패하면 401 → ApiError)
export async function me(): Promise<User> {
  const res = await request('/user/me')
  return res.json()
}
