import { useCallback, useEffect, useState } from 'react'
import type { Task, TaskInput } from './types/task'
import type { Credentials, SignupInput, User } from './types/user'
import { ApiError } from './api/http'
import { addTask, deleteTask, getTasks, updateTask } from './api/taskApi'
import { login, logout, me, signup } from './api/userApi'
import AuthForm from './components/AuthForm'
import TaskForm from './components/TaskForm'
import TaskItem from './components/TaskItem'
import './App.css'

function App() {
  // 상태: 값이 바뀌면 화면이 자동으로 다시 그려짐
  const [user, setUser] = useState<User | null>(null)   // 로그인한 사용자 (null이면 로그아웃 상태)
  const [checking, setChecking] = useState(true)        // 처음에 로그인 여부를 서버에 물어보는 중
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // 오류 처리 공통: 401이면 토큰이 만료/무효인 것이므로 로그인 화면으로 돌려보냄
  const handleError = useCallback((e: unknown, failMessage: string) => {
    if (e instanceof ApiError && e.status === 401) {
      setUser(null)
      return
    }
    setError(`${failMessage} (${e instanceof Error ? e.message : e})`)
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
  const run = async (action: () => Promise<unknown>, failMessage: string) => {
    try {
      await action()
      await loadTasks()
    } catch (e) {
      handleError(e, failMessage)
    }
  }

  const handleAdd = (input: TaskInput) => run(() => addTask(input), '추가하지 못했습니다.')
  const handleUpdate = (id: number, input: TaskInput) =>
    run(() => updateTask(id, input), '수정하지 못했습니다.')
  const handleDelete = (id: number) => run(() => deleteTask(id), '삭제하지 못했습니다.')

  if (checking) {
    return <p className="empty app">확인 중...</p>
  }

  // 로그인 전: 로그인/회원가입 화면
  if (!user) {
    return (
      <div className="app">
        <h1>Todo</h1>
        {error && <p className="error">{error}</p>}
        <AuthForm onLogin={handleLogin} onSignup={handleSignup} />
      </div>
    )
  }

  // 로그인 후: 내 할 일 화면
  return (
    <div className="app">
      <div className="header">
        <h1>Todo</h1>
        <div>
          <span className="username">{user.userName}님</span>
          <button onClick={handleLogout}>로그아웃</button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <TaskForm onAdd={handleAdd} />

      {loading ? (
        <p className="empty">불러오는 중...</p>
      ) : (
        <>
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </ul>
          {tasks.length === 0 && !error && <p className="empty">할 일이 없습니다.</p>}
        </>
      )}
    </div>
  )
}

export default App
