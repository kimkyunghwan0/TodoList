import { useState } from 'react'
import type { Task, TaskInput } from '../types/task'

interface Props {
  task: Task
  onUpdate: (id: number, input: TaskInput) => Promise<void>
  onDelete: (id: number) => Promise<void>
}

// 목록의 한 줄. 보기 모드와 수정 모드를 오간다.
export default function TaskItem({ task, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [url, setUrl] = useState(task.url ?? '')

  const startEdit = () => {
    setTitle(task.title)
    setUrl(task.url ?? '')
    setEditing(true)
  }

  const save = async () => {
    if (!title.trim()) return
    await onUpdate(task.id, { title: title.trim(), url: url.trim() })
    setEditing(false)
  }

  if (editing) {
    return (
      <li>
        <span className="task-id">{task.id}</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        <input value={url} onChange={(e) => setUrl(e.target.value)} />
        <button onClick={save}>저장</button>
        <button onClick={() => setEditing(false)}>취소</button>
      </li>
    )
  }

  return (
    <li>
      <span className="task-id">{task.id}</span>
      {task.url ? (
        <a href={task.url} target="_blank" rel="noreferrer">
          {task.title}
        </a>
      ) : (
        <span className="task-title">{task.title}</span>
      )}
      <button onClick={startEdit}>수정</button>
      <button onClick={() => onDelete(task.id)}>삭제</button>
    </li>
  )
}
