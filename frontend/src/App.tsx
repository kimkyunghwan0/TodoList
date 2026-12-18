import { useCallback, useEffect, useState } from 'react'
import type { Task, TaskInput } from './types/task'
import type { Credentials, SignupInput, User } from './types/user'
import { ApiError } from './api/http'
import { addTask, deleteTask, getTasks, updateTask } from './api/taskApi'
import { login, logout, me, signup } from './api/userApi'
import AuthForm from './components/AuthForm'
import TaskForm from './components/TaskForm'
import TaskItem from './components/TaskItem'
import { useDueNotification } from './hooks/useDueNotification'
import './App.css'

type Filter = 'all' | 'active' | 'done'
type Sort = 'no' | 'recent' | 'due' | 'priority'

const FILTER_LABELS: Record<Filter, string> = { all: '전체', active: '진행 중', done: '완료' }
const SORT_LABELS: Record<Sort, string> = {
  no: '등록순',
  recent: '최신순',
  due: '마감일순',
  priority: '우선순위순',
}
const EMPTY_MESSAGES: Record<Filter, string> = {
  all: '아직 할 일이 없습니다. 위에서 첫 할 일을 추가해 보세요.',
  active: '진행 중인 할 일이 없습니다.',
  done: '완료한 할 일이 없습니다.',
}

function App() {
  // 상태: 값이 바뀌면 화면이 자동으로 다시 그려짐
  const [user, setUser] = useState<User | null>(null)   // 로그인한 사용자 (null이면 로그아웃 상태)
  const [checking, setChecking] = useState(true)        // 처음에 로그인 여부를 서버에 물어보는 중
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<Filter>('all')   // 목록 필터: 전체 / 진행 중 / 완료
  const [sort, setSort] = useState<Sort>('no')          // 정렬 기준
  const [query, setQuery] = useState('')                // 검색어 (제목, 메모)
  const { permission, requestPermission } = useDueNotification(user?.userId, tasks)   // 마감 임박 브라우저 알림
  const [folded, setFolded] = useState<Record<string, boolean>>({})   // 접어 둔 그룹 (전체 탭의 진행 중 / 완료)

  // 오류 처리 공통: 401이면 토큰이 만료/무효인 것이므로 로그인 화면으로 돌려보냄
  const handleError = useCallback((e: unknown, failMessage: string) => {
    if (e instanceof ApiError && e.status === 401) {
      setUser(null)
      return
    }
    setError(`${failMessage} ${e instanceof Error ? e.message : e}`)
  }, [])

  // 화면이 처음 열릴 때: 저장된 토큰이 아직 유효한지 서버에 확인 (새로고침해도 로그인 유지)
  useEffect(() => {
    me()
      .then(setUser)
      .catch((e) => {
        if (!(e instanceof ApiError && e.status === 401)) {
          setError('서버에 연결할 수 없습니다. 백엔드(8080)가 켜져 있는지 확인하세요.')
        }
      })
      .finally(() => setChecking(false))
  }, [])

  // 내 할 일 목록 불러오기
  const loadTasks = useCallback(async () => {
    try {
      setTasks(await getTasks())
      setError('')
    } catch (e) {
      handleError(e, '목록을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [handleError])

  // 로그인 상태가 되면 목록을 불러오고, 로그아웃되면 목록을 비움
  useEffect(() => {
    if (user) {
      setLoading(true)
      loadTasks()
    } else {
      setTasks([])
    }
  }, [user, loadTasks])

  // 회원가입 후 바로 로그인까지 진행
  const handleSignup = async (input: SignupInput) => {
    await signup(input)
    setUser(await login({ userId: input.userId, password: input.password }))
  }

  const handleLogin = async (credentials: Credentials) => {
    setUser(await login(credentials))
  }

  const handleLogout = async () => {
    await logout()    // 서버의 리프레시 토큰과 브라우저의 토큰 삭제
    setUser(null)
    setError('')
  }

  // 변경 작업(추가/수정/삭제) 공통 처리: 실행 → 성공하면 목록 새로고침, 실패하면 오류 표시
  // 성공 여부(true/false)를 돌려줘서, 호출한 쪽이 입력창을 비울지/수정 모드를 닫을지 정함
  const run = async (action: () => Promise<unknown>, failMessage: string): Promise<boolean> => {
    try {
      await action()
      await loadTasks()
      return true
    } catch (e) {
      handleError(e, failMessage)
      return false
    }
  }

  const handleAdd = (input: TaskInput) => run(() => addTask(input), '추가하지 못했습니다.')
  const handleUpdate = (taskNo: number, input: TaskInput) =>
    run(() => updateTask(taskNo, input), '수정하지 못했습니다.')
  const handleDelete = (taskNo: number) => run(() => deleteTask(taskNo), '삭제하지 못했습니다.')

  // 완료한 할 일을 모두 삭제 (검색어와 상관없이 완료 전체). 되돌릴 수 없으므로 먼저 확인
  const handleClearDone = async () => {
    const doneTasks = tasks.filter((t) => t.done === '1')
    if (!window.confirm(`완료한 할 일 ${doneTasks.length}개를 모두 삭제할까요? 되돌릴 수 없습니다.`)) return
    await run(async () => {
      for (const t of doneTasks) {
        await deleteTask(t.taskNo)
      }
    }, '삭제하지 못했습니다.')
  }

  // 필터에 맞는 할 일만 보여 주고, 탭에 개수를 함께 표시
  const counts: Record<Filter, number> = {
    all: tasks.length,
    active: tasks.filter((t) => t.done === '0').length,
    done: tasks.filter((t) => t.done === '1').length,
  }
  const sortFns: Record<Sort, (a: Task, b: Task) => number> = {
    no: (a, b) => a.taskNo - b.taskNo,
    recent: (a, b) => b.taskNo - a.taskNo,   // 번호는 등록 순서대로 늘어나므로 번호 역순이 최신순
    // 마감일이 없는 항목은 맨 뒤로
    due: (a, b) => (a.dueDate ?? '9999-99-99').localeCompare(b.dueDate ?? '9999-99-99') || a.taskNo - b.taskNo,
    priority: (a, b) => (a.priority ?? '2').localeCompare(b.priority ?? '2') || a.taskNo - b.taskNo,
  }
  const keyword = query.trim().toLowerCase()
  const visibleTasks = tasks
    .filter((t) => filter === 'all' || (filter === 'done') === (t.done === '1'))
    .filter((t) => !keyword || t.title.toLowerCase().includes(keyword) || (t.content ?? '').toLowerCase().includes(keyword))
    .sort(sortFns[sort])

  if (checking) {
    return <p className="empty app">확인 중...</p>
  }

  // 로그인 전: 로그인/회원가입 화면
  if (!user) {
    return (
      <div className="app app-narrow">
        <h1 className="brand">Todo</h1>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <AuthForm onLogin={handleLogin} onSignup={handleSignup} />
      </div>
    )
  }

  // 로그인 후: 내 할 일 화면
  return (
    <div className="app">
      <header className="header">
        <h1 className="brand">Todo</h1>
        <div className="user-box">
          {permission === 'default' && (
            <button className="btn btn-ghost btn-sm" onClick={requestPermission}>
              🔔 마감 알림 켜기
            </button>
          )}
          <span className="username">{user.userName}님</span>
          <button className="btn btn-ghost" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
          <button className="error-close" onClick={() => setError('')} aria-label="오류 닫기">
            ×
          </button>
        </p>
      )}

      <TaskForm onAdd={handleAdd} />

      <div className="search-box">
        <input
          type="search"
          placeholder="검색 (제목, 메모)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="검색"
        />
      </div>

      <div className="tabs" role="tablist">
        {(Object.keys(FILTER_LABELS) as Filter[]).map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            className={filter === f ? 'tab active' : 'tab'}
            onClick={() => setFilter(f)}
          >
            {FILTER_LABELS[f]} <span className="tab-count">{counts[f]}</span>
          </button>
        ))}
        <div className="tab-tools">
          {counts.done > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={handleClearDone}>
              완료 비우기
            </button>
          )}
          <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="정렬">
            {(Object.keys(SORT_LABELS) as Sort[]).map((s) => (
              <option key={s} value={s}>
                {SORT_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="empty">불러오는 중...</p>
      ) : (
        <>
          {/* 전체 탭: 진행 중(done=0)과 완료(done=1)를 나눠서 묶어 보여 줌. 그 외 탭은 하나의 목록 */}
          {(filter === 'all'
            ? [
                { key: 'active', title: '진행 중', items: visibleTasks.filter((t) => t.done === '0') },
                { key: 'done', title: '완료', items: visibleTasks.filter((t) => t.done === '1') },
              ].filter((g) => g.items.length > 0)
            : [{ key: filter, title: '', items: visibleTasks }]
          ).map((group) => (
            <section key={group.key} className="task-group">
              {group.title && (
                <button
                  className="group-title"
                  aria-expanded={!folded[group.key]}
                  onClick={() => setFolded({ ...folded, [group.key]: !folded[group.key] })}
                >
                  <span className="group-arrow">{folded[group.key] ? '▸' : '▾'}</span>
                  {group.title} {group.items.length}개
                </button>
              )}
              {!folded[group.key] && (
                <ul className="task-list">
                  {group.items.map((task) => (
                    <TaskItem
                      key={task.taskNo}
                      task={task}
                      onUpdate={handleUpdate}
                      onDelete={handleDelete}
                    />
                  ))}
                </ul>
              )}
            </section>
          ))}
          {visibleTasks.length === 0 && !error && (
            <p className="empty empty-box">{keyword ? '검색 결과가 없습니다.' : EMPTY_MESSAGES[filter]}</p>
          )}
        </>
      )}
    </div>
  )
}

export default App
