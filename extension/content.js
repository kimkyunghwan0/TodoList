// 웹 앱(localhost:5173) 페이지 안에서 실행되는 content script
// 웹 앱이 가진 로그인 토큰을 확장의 저장소(chrome.storage)와 주고받는 다리 역할만 한다.
//  - 웹 앱 → 확장: 로그인, 토큰 재발급, 로그아웃 때 { type: 'push' } 로 최신 토큰을 보냄
//  - 확장 → 웹 앱: 웹 앱이 { type: 'pull' } 로 물으면 확장이 가진 토큰을 돌려줌
//    (확장이 백그라운드에서 토큰을 재발급했다면 웹 앱의 리프레시 토큰은 이미 무효이기 때문)
// 토큰마다 저장 시각(at)이 있어서 더 최신인 쪽이 이김

// 웹 앱이 "확장이 설치돼 있다"는 것을 알 수 있도록 표시 (웹 앱의 중복 알림 방지, 토큰 공유 켜기)
document.documentElement.dataset.todoExt = '1'

window.addEventListener('message', async (event) => {
  // 같은 페이지에서 웹 앱이 보낸 메시지만 처리
  if (event.source !== window || event.data?.source !== 'todo-app') return

  const { type } = event.data

  if (type === 'config') {   // 웹 앱의 config.js 값(서버/웹 앱 주소)을 저장: 확장은 이 주소로 서버를 호출함
    const { API_URL, APP_URL } = event.data.config ?? {}
    if (typeof API_URL === 'string' && typeof APP_URL === 'string') {
      await chrome.storage.local.set({ config: { API_URL, APP_URL } })
    }
    return
  }

  const { tokenState } = await chrome.storage.local.get('tokenState')   // { tokens, at }

  if (type === 'push') {
    const { tokens, at } = event.data
    if (typeof at === 'number' && at >= (tokenState?.at ?? 0)) {
      await chrome.storage.local.set({ tokenState: { tokens, at } })
    }
  } else if (type === 'pull') {
    window.postMessage(
      { source: 'todo-ext', type: 'tokens', tokens: tokenState?.tokens ?? null, at: tokenState?.at ?? 0 },
      window.location.origin,
    )
  }
})
