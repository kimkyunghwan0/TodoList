// 두 토큰을 브라우저 localStorage에 보관: 새로고침해도 로그인이 유지됨
// - 액세스 토큰: API 호출 때마다 헤더에 실어 보냄 (수명 짧음)
// - 리프레시 토큰: 액세스 토큰이 만료됐을 때 새로 받는 용도 (수명 김)
// (주의: localStorage는 XSS 공격 시 읽힐 수 있어서, 실서비스에서는 보관 방식을 따로 설계해야 함)
//
// 크롬 확장 프로그램(extension/)이 설치돼 있으면 같은 토큰을 확장과 공유한다.
// 서버가 사용자당 리프레시 토큰을 하나만 저장하기 때문에, 확장이 따로 로그인하면 이쪽 토큰이 무효가 되기 때문이다.
//  - 토큰이 바뀔 때마다 저장 시각(AT_KEY)과 함께 확장에 보냄 (push)
//  - 확장이 더 새 토큰을 갖고 있으면 받아와서 사용 (pull)
const ACCESS_KEY = 'todo_access_token'
const REFRESH_KEY = 'todo_refresh_token'
const AT_KEY = 'todo_tokens_at'

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY)
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY)

// 확장의 content script가 페이지를 열 때 표시해 두는 값
const hasExtension = () => document.documentElement.dataset.todoExt === '1'

const pushToExtension = (tokens: { access: string; refresh: string } | null, at: number) => {
  if (hasExtension()) {
    window.postMessage({ source: 'todo-app', type: 'push', tokens, at }, window.location.origin)
  }
}

// 서버/웹 앱 주소(config.js)를 확장에 알려 줌: 확장에는 주소 설정 파일이 따로 없음
// 확장의 content script는 페이지보다 먼저 실행되므로, 이 모듈이 불러와지는 시점에 이미 표시가 있음
if (hasExtension()) {
  window.postMessage({ source: 'todo-app', type: 'config', config: window.APP_CONFIG }, window.location.origin)
}

export const setTokens = (access: string, refresh: string) => {
  const at = Date.now()
  localStorage.setItem(ACCESS_KEY, access)
  localStorage.setItem(REFRESH_KEY, refresh)
  localStorage.setItem(AT_KEY, String(at))
  pushToExtension({ access, refresh }, at)
}

export const clearTokens = () => {
  const at = Date.now()
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.setItem(AT_KEY, String(at))
  pushToExtension(null, at)
}

// 확장이 이쪽보다 새로운 토큰을 갖고 있으면 받아와서 저장. 새 토큰을 받았으면 true
// (확장이 백그라운드에서 토큰을 재발급하면 이쪽에 있던 리프레시 토큰은 이미 무효라서 필요함)
export function pullFromExtension(): Promise<boolean> {
  if (!hasExtension()) return Promise.resolve(false)

  return new Promise((resolve) => {
    const finish = (applied: boolean) => {
      clearTimeout(timer)
      window.removeEventListener('message', onMessage)
      resolve(applied)
    }
    const onMessage = (e: MessageEvent) => {
      if (e.source !== window || e.data?.source !== 'todo-ext' || e.data.type !== 'tokens') return
      const { tokens, at }: { tokens: { access: string; refresh: string } | null; at: number } = e.data
      if (!(at > Number(localStorage.getItem(AT_KEY) ?? 0))) return finish(false)   // 이쪽이 더 최신
      localStorage.setItem(AT_KEY, String(at))
      if (tokens) {
        localStorage.setItem(ACCESS_KEY, tokens.access)
        localStorage.setItem(REFRESH_KEY, tokens.refresh)
      } else {
        localStorage.removeItem(ACCESS_KEY)
        localStorage.removeItem(REFRESH_KEY)
      }
      finish(tokens !== null)
    }
    const timer = setTimeout(() => finish(false), 500)   // 확장이 응답하지 않으면 포기
    window.addEventListener('message', onMessage)
    window.postMessage({ source: 'todo-app', type: 'pull' }, window.location.origin)
  })
}
