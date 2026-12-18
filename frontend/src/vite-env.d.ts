/// <reference types="vite/client" />

// public/config.js 가 만들어 주는 실행 시점 설정
interface Window {
  APP_CONFIG: { API_URL: string; APP_URL: string }
}
