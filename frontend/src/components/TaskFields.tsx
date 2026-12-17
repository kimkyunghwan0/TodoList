import type { Priority } from '../types/task'
import { PRIORITY_LABELS } from '../types/task'

interface Props {
  dueDate: string
  priority: Priority
  content: string
  minDue: string        // 마감일로 고를 수 있는 가장 이른 날 (등록일). 빈 문자열이면 제한 없음
  dueError?: string
  onDueDate: (value: string) => void
  onPriority: (value: Priority) => void
  onContent: (value: string) => void
}

// 마감일 / 우선순위 / 메모 입력 줄. 할 일 추가 폼(TaskForm)과 수정 모드(TaskItem)가 함께 씀
export default function TaskFields({ dueDate, priority, content, minDue, dueError, onDueDate, onPriority, onContent }: Props) {
  return (
    <div className="add-row">
      <label className="field field-sm">
        <span className="field-label">마감일</span>
        <input
          type="date"
          className={dueError ? 'invalid' : ''}
          value={dueDate}
          min={minDue}
          onChange={(e) => onDueDate(e.target.value)}
        />
        {dueError && <small className="field-error">{dueError}</small>}
      </label>
      <label className="field field-sm">
        <span className="field-label">우선순위</span>
        <select value={priority} onChange={(e) => onPriority(e.target.value as Priority)}>
          {(Object.keys(PRIORITY_LABELS) as Priority[]).map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
      </label>
      <label className="field grow">
        <span className="field-label">메모</span>
        <input
          placeholder="메모 (선택)"
          maxLength={1000}
          value={content}
          onChange={(e) => onContent(e.target.value)}
        />
      </label>
    </div>
  )
}
