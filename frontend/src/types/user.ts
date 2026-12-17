// 서버가 알려 주는 로그인 사용자 정보 (비밀번호는 내려오지 않음)
export interface User {
  userId: string     // 로그인 아이디
  userName: string   // 화면에 표시할 이름
}

// 로그인 성공 시 서버가 주는 값: 액세스/리프레시 토큰 + 사용자 정보
export interface LoginResponse extends User {
  accessToken: string
  refreshToken: string
}

// 로그인 때 서버로 보내는 값
export interface Credentials {
  userId: string
  password: string
}

// 회원가입 때 서버로 보내는 값
export interface SignupInput extends Credentials {
  userName: string
}
