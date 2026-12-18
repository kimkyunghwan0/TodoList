// 확장의 백그라운드(service worker): 웹 앱 탭이 닫혀 있어도 서버에서 할 일을 가져와 PC 알림을 띄운다.
// 알림(chrome.notifications), 주기 실행(chrome.alarms), 저장(chrome.storage)을 사용한다.
//
// 알림 조건 (웹 앱의 useDueNotification과 같은 규칙): 진행 중인 할 일 중
//   - 마감이 오늘까지(오늘 포함, 지난 것 포함)이거나
//   - 우선순위가 '높음'인 것
// 하루에 한 번, 알림 하나로 묶어서 알려 줌 (사용자별로 마지막 알림 날짜를 저장)
//
// 서버가 내 PC에서 돌고 있어서, PC를 켠 직후에는 서버가 아직 꺼져 있을 수 있음.
// 그래서 서버에서 목록을 가져올 때마다 chrome.storage에 저장해 두고(tasksCache),
// 서버에 연결할 수 없으면 마지막으로 가져온 목록으로 알림 (마감일은 "오늘" 기준으로 다시 계산하므로 날짜는 정확함)

// 서버/웹 앱 주소는 이 확장에 따로 두지 않고, 웹 앱이 열릴 때 보내 준 frontend/public/config.js 의 값을 사용
async function loadConfig() {
  const { config } = await chrome.storage.local.get('config')
  return config ?? null   // { API_URL, APP_URL }
}

const ALARM = 'todo-check'
const CHECK_MINUTES = 30   // 브라우저가 계속 켜져 있을 때 날짜가 바뀐 것을 확인하는 간격
const ID_PREFIX = 'todo-'   // 알림 ID는 항상 이 글자로 시작

const todayString = () => new Date().toLocaleDateString('sv-SE')   // "2026-12-18"

// ---------- 토큰 (웹 앱과 공유: content.js가 chrome.storage에 저장해 줌) ----------
async function loadTokens() {
  const { tokenState } = await chrome.storage.local.get('tokenState')
  return tokenState?.tokens ?? null
}

async function saveTokens(tokens) {
  await chrome.storage.local.set({ tokenState: { tokens, at: Date.now() } })
}

// JWT의 가운데 부분(payload)에서 사용자 아이디(sub)를 꺼냄. 사용자별 "오늘 알림 보냄" 기록에 사용
function userIdOf(accessToken) {
  try {
    const base64 = accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64)).sub ?? 'unknown'
  } catch {
    return 'unknown'
  }
}

// 리프레시 토큰으로 두 토큰을 새로 받음. 성공하면 새 토큰을 저장해서 돌려주고, 실패하면 null
async function refresh(tokens, apiUrl) {
  try {
    const res = await fetch(`${apiUrl}/user/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokens.refresh }),
    })
    if (!res.ok) return null
    const data = await res.json()
    const next = { access: data.accessToken, refresh: data.refreshToken }
    await saveTokens(next)   // 웹 앱은 다음에 열릴 때 pull로 이 토큰을 받아 감
    return next
  } catch {
    return null
  }
}

// 내 할 일 목록. 액세스 토큰이 만료(401)됐으면 한 번 재발급해서 다시 시도. 실패하면 null
async function fetchTasks(tokens, apiUrl) {
  const get = (t) => fetch(`${apiUrl}/task/getAll`, { headers: { Authorization: `Bearer ${t.access}` } })
  try {
    let res = await get(tokens)
    if (res.status === 401) {
      const next = await refresh(tokens, apiUrl)
      if (!next) return null
      tokens = next
      res = await get(tokens)
    }
    return res.ok ? { tasks: await res.json(), tokens } : null
  } catch {
    return null   // 서버가 꺼져 있으면 조용히 건너뜀
  }
}

// ---------- 마지막으로 가져온 목록 (서버가 꺼져 있을 때 대비) ----------
async function saveCache(userId, tasks) {
  await chrome.storage.local.set({ tasksCache: { userId, tasks } })
}

async function loadCache(userId) {
  const { tasksCache } = await chrome.storage.local.get('tasksCache')
  return tasksCache?.userId === userId ? tasksCache.tasks : null   // 다른 사용자의 목록은 쓰지 않음
}

// ---------- 알림 내용 ----------
function buildLines(tasks, today) {
  return tasks
    .filter((t) => t.done === '0')
    .flatMap((t) => {
      const tags = []
      if (t.dueDate && t.dueDate < today) tags.push('마감 지남')
      else if (t.dueDate === today) tags.push('오늘 마감')
      if (t.priority === '1') tags.push('높음')
      return tags.length > 0 ? [`[${tags.join(', ')}] ${t.title}`] : []
    })
}

// 알림 ID가 이전과 같으면 Chrome은 "새 알림"이 아니라 기존 알림의 "갱신"으로 취급해서 팝업을 다시 띄우지 않음
// 그래서 알림마다 다른 ID를 쓰고, 알림 센터에 남은 이전 알림은 먼저 지움
function notify(title, message) {
  chrome.notifications.getAll((existing) => {
    Object.keys(existing).filter((id) => id.startsWith(ID_PREFIX)).forEach((id) => chrome.notifications.clear(id))
    chrome.notifications.create(`${ID_PREFIX}${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icon128.png',
      title,
      message,
      priority: 1,
    })
  })
}

// ---------- 확인 ----------
// force가 true면(확장 아이콘 클릭) 하루 한 번 제한과 상관없이 결과를 항상 알려 줌
async function check(force = false) {
  const tokens = await loadTokens()
  const config = await loadConfig()   // 서버 주소: 웹 앱이 열릴 때 토큰과 함께 받아 둠
  if (!tokens || !config) {
    await chrome.storage.local.remove('tasksCache')   // 로그아웃 상태: 저장해 둔 목록도 지움
    return
  }

  const result = await fetchTasks(tokens, config.API_URL)
  const userId = userIdOf((result?.tokens ?? tokens).access)

  let tasks
  let stale = false   // 서버에서 가져오지 못해 저장해 둔 목록을 쓰는 경우
  if (result) {
    tasks = result.tasks
    await saveCache(userId, tasks)
  } else {
    tasks = await loadCache(userId)
    stale = true
    if (!tasks) {
      if (force) notify('Todo 마감 알림', '할 일을 가져오지 못했습니다. 서버와 로그인 상태를 확인해 주세요.')
      return
    }
  }

  const today = todayString()
  const key = `notified_${userId}`
  if (!force && (await chrome.storage.local.get(key))[key] === today) return   // 오늘은 이미 알림

  const lines = buildLines(tasks, today)
  if (lines.length === 0) {
    if (force) notify('Todo 마감 알림', '오늘 확인할 할 일이 없습니다.')
    return
  }

  const body = lines.slice(0, 3).join('\n') + (lines.length > 3 ? `\n외 ${lines.length - 3}개` : '')
  notify(`오늘 확인할 할 일 ${lines.length}개${stale ? ' (마지막으로 불러온 목록)' : ''}`, body)
  if (!force) await chrome.storage.local.set({ [key]: today })   // 아이콘 클릭(테스트)은 "오늘 알림 보냄"으로 기록하지 않음
}

// ---------- 언제 확인하나 ----------
function ensureAlarm() {
  chrome.alarms.create(ALARM, { periodInMinutes: CHECK_MINUTES })
}

chrome.runtime.onInstalled.addListener(() => {
  ensureAlarm()
  check()
})
chrome.runtime.onStartup.addListener(() => {   // 브라우저를 켤 때
  ensureAlarm()
  check()
})
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM) check()
})
// 웹 앱에서 로그인해서 토큰이 새로 저장되면 바로 확인
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.tokenState) return
  const { newValue, oldValue } = changes.tokenState
  if (newValue?.tokens && !oldValue?.tokens) check()
  if (!newValue?.tokens) chrome.storage.local.remove('tasksCache')   // 웹 앱에서 로그아웃하면 저장해 둔 목록도 지움
})
// 확장 아이콘을 누르면 지금 바로 확인 (테스트용)
chrome.action.onClicked.addListener(() => check(true))
// 알림을 누르면 웹 앱 열기
chrome.notifications.onClicked.addListener(async (id) => {
  if (!id.startsWith(ID_PREFIX)) return
  const config = await loadConfig()
  if (config) chrome.tabs.create({ url: config.APP_URL })
  chrome.notifications.clear(id)
})
