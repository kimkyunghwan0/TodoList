import { useEffect, useState } from 'react'
import type { Task } from '../types/task'

type Permission = NotificationPermission | 'unsupported'

// 오늘(브라우저 시간대) 날짜 "2026-12-18"
const todayString = () => new Date().toLocaleDateString('sv-SE')

// 브라우저 알림(Notification API)으로 아래 항목을 하루에 한 번, 한 개의 알림으로 묶어서 알려 줌 (진행 중인 할 일만 대상)
//  - 마감이 오늘까지(오늘 포함, 지난 것 포함)인 할 일
//  - 우선순위가 '높음'인 할 일 (마감일과 상관없이)
//  - 알림 권한은 사용자가 직접 허용해야 해서 requestPermission()을 버튼에서 호출
//  - 마지막으로 알린 날짜를 localStorage에 사용자별로 저장해서, 새로고침하거나 다시 열어도 같은 날에는 울리지 않음
//  - 앱(탭)이 열려 있는 동안 1분마다 확인해서, 밤을 넘겨 날짜가 바뀌면 새 날짜 기준으로 알려 줌
export function useDueNotification(userId: string | undefined, tasks: Task[]) {
  // 크롬 확장(extension/)이 설치돼 있으면 확장이 알림을 담당하므로 여기서는 알리지 않음 (중복 방지)
  const hasExtension = document.documentElement.dataset.todoExt === '1'
  const [permission, setPermission] = useState<Permission>(
    hasExtension || !('Notification' in window) ? 'unsupported' : Notification.permission,
  )

  const requestPermission = async () => {
    if (!('Notification' in window)) return
    setPermission(await Notification.requestPermission())
  }

  useEffect(() => {
    if (!userId || permission !== 'granted') return

    const check = () => {
      const today = todayString()
      const key = `todo_notified_${userId}`
      if (localStorage.getItem(key) === today) return   // 오늘은 이미 알림

      // 알릴 항목: 오늘까지 마감이거나 우선순위 높음 (한 항목이 둘 다여도 한 번만)
      const lines = tasks
        .filter((t) => t.done === '0')
        .flatMap((t) => {
          const tags: string[] = []
          if (t.dueDate !== null && t.dueDate < today) tags.push('마감 지남')
          else if (t.dueDate === today) tags.push('오늘 마감')
          if (t.priority === '1') tags.push('높음')
          return tags.length > 0 ? [`[${tags.join(', ')}] ${t.title}`] : []
        })
      if (lines.length === 0) return

      const body = lines.slice(0, 5).join('\n') + (lines.length > 5 ? `\n외 ${lines.length - 5}개` : '')
      new Notification(`오늘 확인할 할 일 ${lines.length}개`, { body })
      localStorage.setItem(key, today)
    }

    check()
    const timer = setInterval(check, 60_000)
    return () => clearInterval(timer)
  }, [userId, tasks, permission])

  return { permission, requestPermission }
}
