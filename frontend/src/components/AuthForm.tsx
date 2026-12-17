import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Credentials, SignupInput } from '../types/user'

interface Props {
  onLogin: (credentials: Credentials) => Promise<void>
  onSignup: (input: SignupInput) => Promise<void>
}

// 로그인 / 회원가입 폼 (모드를 전환해서 하나의 폼으로 처리)
export default function AuthForm({ onLogin, onSignup }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [userName, setUserName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const isLogin = mode === 'login'

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (isLogin) {
        await onLogin({ userId, password })
      } else {
        await onSignup({ userId, password, userName })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '요청에 실패했습니다.')
    } finally {
      setBusy(false)
    }
  }

  const switchMode = () => {
    setMode(isLogin ? 'signup' : 'login')
    setError('')
  }

  return (
    <form className="card auth-form" onSubmit={handleSubmit} noValidate>
      <h2>{isLogin ? '로그인' : '회원가입'}</h2>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <label className="field">
        <span>아이디</span>
        <input
          placeholder={isLogin ? '아이디' : '아이디 (3자 이상)'}
          value={userId}
          autoComplete="username"
          onChange={(e) => setUserId(e.target.value)}
        />
      </label>

      <label className="field">
        <span>비밀번호</span>
        <input
          type="password"
          placeholder={isLogin ? '비밀번호' : '비밀번호 (6자 이상)'}
          value={password}
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      {!isLogin && (
        <label className="field">
          <span>이름</span>
          <input
            placeholder="화면에 표시할 이름"
            value={userName}
            autoComplete="name"
            onChange={(e) => setUserName(e.target.value)}
          />
        </label>
      )}

      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? '처리 중...' : isLogin ? '로그인' : '가입하고 시작하기'}
      </button>

      <button type="button" className="link-button" onClick={switchMode}>
        {isLogin ? '계정이 없나요? 회원가입' : '이미 계정이 있나요? 로그인'}
      </button>
    </form>
  )
}
