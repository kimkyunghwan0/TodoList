import { useState } from 'react'
import type { FormEvent } from 'react'
import type { TaskInput } from '../types/task'

interface Props {
  onAdd: (input: TaskInput) => Promise<void>
}

// 할 일 추가 폼
export default function TaskForm({ onAdd }: Props) {
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault() // 폼 제출 시 페이지가 새로고침되는 기본 동작 막기
    if (!title.trim()) return
    await onAdd({ title: title.trim(), url: url.trim() })
    setTitle('')
    setUrl('')
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <input
        placeholder="제목"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        placeholder="URL (선택)"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <button type="submit">추가</button>
    </form>
  )
}
