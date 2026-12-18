import { useState } from 'react'
import type { Priority, Task, TaskInput } from '../types/task'
import { PRIORITY_LABELS } from '../types/task'
import TaskFields from './TaskFields'

interface Props {
  task: Task
  onUpdate: (taskNo: number, input: TaskInput) => Promise<boolean>   // 성공하면 true
  onDelete: (taskNo: number) => Promise<boolean>
}

// 목록의 한 줄. 보기 모드와 수정 모드를 오간다.
export default function TaskItem({ task, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [dueDate, setDueDate] = useState(task.dueDate ?? '')
  const [priority, setPriority] = useState<Priority>(task.priority ?? '2')
  const [content, setContent] = useState(task.content ?? '')
  const [error, setError] = useState('')

  // 마감일로 고를 수 있는 가장 이른 날 = 등록일 (등록일이 없는 옛 데이터는 제한 없음)
  const minDue = task.createdAt ? task.createdAt.slice(0, 10) : ''

  const startEdit = () => {
    setTitle(task.title)
    setDueDate(task.dueDate ?? '')
    setPriority(task.priority ?? '2')
    setContent(task.content ?? '')
    setError('')
    setEditing(true)
  }

  // 서버는 보낸 값으로 덮어쓰므로, 어떤 수정이든 현재 값 전체를 함께 보냄
  const toInput = (over: Partial<TaskInput> = {}): TaskInput => ({
    title: task.title,
    done: task.done,
    dueDate: task.dueDate,
    priority: task.priority ?? '2',
    content: task.content ?? '',
    ...over,
  })

  const save = async () => {
    if (!title.trim()) return setError('제목을 입력하세요.')
    // 마감일은 등록일보다 이전일 수 없음 (서버도 같은 검사를 함). 마감일을 바꾸지 않았으면 검사하지 않음
    if (dueDate && dueDate !== task.dueDate && dueDate < minDue) return setError(`마감일은 등록일(${minDue})보다 이전일 수 없습니다.`)
    setError('')
    // 서버 처리에 성공했을 때만 수정 모드를 닫음 (실패하면 입력한 내용을 그대로 둠)
    const input = toInput({ title: title.trim(), dueDate: dueDate || null, priority, content: content.trim() })
    if (await onUpdate(task.taskNo, input)) {
      setEditing(false)
    }
  }

  if (editing) {
    return (
      <li className="task editing">
        <div className="task-edit">
          <input
            className={error && !title.trim() ? 'invalid' : ''}
            value={title}
            placeholder="제목"
            onChange={(e) => setTitle(e.target.value)}
          />
          <TaskFields
            dueDate={dueDate}
            priority={priority}
            content={content}
            minDue={minDue}
            onDueDate={setDueDate}
            onPriority={setPriority}
            onContent={setContent}
          />
          {error && <small className="field-error">{error}</small>}
        </div>
        <div className="task-actions">
          <button className="btn btn-primary btn-sm" onClick={save}>
            저장
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
            취소
          </button>
        </div>
      </li>
    )
  }

  // 체크박스: 완료 여부만 바꿔서 서버에 저장 (나머지는 그대로)
  const toggleDone = () => onUpdate(task.taskNo, toInput({ done: task.done === '1' ? '0' : '1' }))

  const level = task.priority ?? '2'
  const overdue = task.done === '0' && task.dueDate !== null && task.dueDate < new Date().toLocaleDateString('sv-SE')

  return (
    <li className={task.done === '1' ? 'task done' : 'task'}>
      <input
        type="checkbox"
        className="task-check"
        checked={task.done === '1'}
        onChange={toggleDone}
        aria-label={`${task.title} 완료`}
      />
      <div className="task-main">
        <div className="task-line">
          {level !== '2' && <span className={`badge badge-p${level}`}>{PRIORITY_LABELS[level]}</span>}
          <span className="task-title">{task.title}</span>
        </div>
        {task.content && <p className="task-content">{task.content}</p>}
        {(task.createdAt || task.dueDate) && (
          <p className="task-meta">
            {/* 등록일 ~ 마감일 (한쪽만 있으면 있는 것만 표시) */}
            {task.createdAt && <span>{task.createdAt.slice(0, 10)}</span>}
            {task.dueDate && (
              <span className={overdue ? 'due overdue' : 'due'}>
                {' ~ '}
                {task.dueDate}
                {overdue && ' (마감 지남)'}
              </span>
            )}
          </p>
        )}
      </div>
      <div className="task-actions">
        <button className="btn btn-ghost btn-sm" onClick={startEdit}>
          수정
        </button>
        <button className="btn btn-danger btn-sm" onClick={() => window.confirm(`"${task.title}"을(를) 삭제할까요?`) && onDelete(task.taskNo)}>
          삭제
        </button>
      </div>
    </li>
  )
}
