import type { Task, TaskInput } from '../types/task'
import { jsonRequest, request } from './http'

// GET /task/getAll  (로그인한 사용자 본인의 할 일만 내려옴)
export async function getTasks(): Promise<Task[]> {
  const res = await request('/task/getAll')
  return res.json()
}

// POST /task/add
export async function addTask(input: TaskInput): Promise<Task> {
  const res = await request('/task/add', jsonRequest('POST', input))
  return res.json()
}

// PUT /task/update/{taskNo}
export async function updateTask(taskNo: number, input: TaskInput): Promise<Task> {
  const res = await request(`/task/update/${taskNo}`, jsonRequest('PUT', input))
  return res.json()
}

// DELETE /task/delete/{taskNo}
export async function deleteTask(taskNo: number): Promise<void> {
  await request(`/task/delete/${taskNo}`, { method: 'DELETE' })
}
