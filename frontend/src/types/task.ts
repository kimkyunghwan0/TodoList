// 백엔드 Task 엔티티와 같은 모양의 타입
export interface Task {
  taskNo: number
  title: string
  done: Done                 // '1' 완료 / '0' 진행 중
  dueDate: string | null     // 마감일 "2026-12-31" (없으면 null)
  createdAt: string | null   // 등록 시각 (옛 데이터는 null일 수 있음)
  priority: Priority | null  // 옛 데이터는 null일 수 있음 (보통으로 취급)
  content: string | null     // 메모
}

// 완료 여부: '1' 완료 / '0' 진행 중 (서버, DB와 같은 문자)
export type Done = '0' | '1'

// 우선순위: '1' 높음 / '2' 보통 / '3' 낮음
export type Priority = '1' | '2' | '3'

// 추가/수정할 때 보내는 값 (taskNo, createdAt은 서버가 부여하므로 제외)
// done은 보내지 않으면 서버가 기존 값을 그대로 둠 (추가할 때는 항상 '0')
// 나머지 값은 보낸 그대로 덮어쓰므로, 일부만 바꿀 때도 기존 값을 함께 보내야 함
export interface TaskInput {
  title: string
  done?: Done
  dueDate: string | null
  priority: Priority
  content: string
}

export const PRIORITY_LABELS: Record<Priority, string> = { '1': '높음', '2': '보통', '3': '낮음' }
