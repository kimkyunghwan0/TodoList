// 백엔드 Task 엔티티(id, title, url)와 같은 모양의 타입
export interface Task {
  id: number
  title: string
  url: string
}

// 추가/수정할 때 보내는 값 (id는 서버가 부여하므로 제외)
export type TaskInput = Omit<Task, 'id'>
