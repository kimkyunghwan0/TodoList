// 실행 시점 설정: 배포할 때 이 파일만 실제 주소로 교체 (다시 빌드할 필요 없음)
// 크롬 확장도 웹 앱이 열릴 때 이 값을 받아 가서 사용함 (extension/ 에는 따로 주소를 두지 않음)
window.APP_CONFIG = {
  API_URL: 'http://localhost:8080',    // 백엔드 서버 주소
  APP_URL: 'http://localhost:5173/',   // 웹 앱 주소
}
