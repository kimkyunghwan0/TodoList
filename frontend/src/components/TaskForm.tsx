import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Priority, TaskInput } from '../types/task'
import TaskFields from './TaskFields'

interface Props {
  onAdd: (input: TaskInput) => Promise<boolean>   // 성공하면 true
}

// 할 일 추가 폼
export default function TaskForm({ onAdd }: Props) {
  const [title, setTitle] = useState('')
  const [titleError, setTitleError] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [dueError, setDueError] = useState('')
  const [priority, setPriority] = useState<Priority>('2')
  const [content, setContent] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault() // 폼 제출 시 페이지가 새로고침되는 기본 동작 막기

    // 서버에 보내기 전에 화면에서 먼저 검사 (서버도 같은 검사를 다시 함)
    const nextTitleError = title.trim() ? '' : '제목을 입력하세요.'
    setTitleError(nextTitleError)
    // 새 할 일의 등록일은 오늘이므로 마감일은 오늘 이후여야 함 (서버도 같은 검사를 함)
    const nextDueError = dueDate && dueDate < new Date().toLocaleDateString('sv-SE') ? '마감일은 등록일(오늘)보다 이전일 수 없습니다.' : ''
    setDueError(nextDueError)
    if (nextTitleError || nextDueError) return

    // 서버 처리에 성공했을 때만 입력창을 비움 (실패하면 입력한 내용을 그대로 둠)
    if (await onAdd({ title: title.trim(), dueDate: dueDate || null, priority, content: content.trim() })) {
      setTitle('')
      setDueDate('')
      setPriority('2')
      setContent('')
    }
  }

  return (
    <form className="card add-form" onSubmit={handleSubmit} noValidate>
      <div className="add-fields">
        <div className="add-row">
        <label className="field grow">
          <input
            className={titleError ? 'invalid' : ''}
            placeholder="제목"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          {titleError && <small className="field-error">{titleError}</small>}
        </label>
        </div>
        <TaskFields
          dueDate={dueDate}
          priority={priority}
          content={content}
          minDue={new Date().toLocaleDateString('sv-SE')}
          dueError={dueError}
          onDueDate={setDueDate}
          onPriority={setPriority}
          onContent={setContent}
        />
      </div>
      <button type="submit" className="btn btn-primary">
        추가
      </button>
    </form>
  )
}
