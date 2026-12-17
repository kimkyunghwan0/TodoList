<div align="center">

# React × Spring Boot Todo App (demo) ✅

React(TypeScript) 프론트엔드와 Spring Boot REST API로 만든 JWT 인증 Todo 앱

![Java](https://img.shields.io/badge/Java-17-007396?style=flat&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F?style=flat&logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat&logo=mysql&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)

</div>

## 📝 소개

프론트엔드(`frontend/`)와 백엔드(`backend/`)를 한 저장소에서 관리하는 Todo 앱입니다.
회원가입 / 로그인 후 **내 할 일만** 추가, 조회, 수정, 삭제할 수 있습니다.

- BCrypt로 암호화한 비밀번호로 회원가입 / 로그인
- Access 토큰 + Refresh 토큰 (`401`이 나면 프론트엔드가 자동으로 갱신)
- 할 일은 사용자별로 관리: 각 사용자는 자기 할 일만 보고 수정할 수 있음

<br />

## 🖼️ 화면 구성


<br />

## 🗂️ APIs

공개 경로: `/user/signup`, `/user/login`, `/user/refresh`. 나머지는 `Authorization: Bearer <access token>` 헤더가 필요합니다.

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/user/signup` | 회원가입 |
| POST | `/user/login` | 로그인 (토큰 발급) |
| POST | `/user/refresh` | Access 토큰 재발급 |
| POST | `/user/logout` | 로그아웃 |
| GET | `/user/me` | 현재 사용자 조회 |
| GET | `/task/getAll` | 내 할 일 목록 |
| GET | `/task/get/{id}` | 할 일 하나 조회 |
| POST | `/task/add` | 할 일 추가 |
| PUT | `/task/update/{id}` | 할 일 수정 |
| DELETE | `/task/delete/{id}` | 할 일 삭제 |

CORS는 `http://localhost:5173`, `http://127.0.0.1:5173`만 허용합니다.

<br />

## ⚙ 기술 스택

| 구분 | 기술 |
|---|---|
| Frontend | React / TypeScript / Vite |
| Backend | Java 17 / Spring Boot 4.2 / Spring Data JPA / Spring Security (JWT) / Lombok |
| Database | MySQL 8.0 |
| Build | Maven Wrapper (Maven 3.9.11, 자동 다운로드) / npm |

<br />

## 🛠️ 프로젝트 구조

```
demo
├─ backend            Spring Boot (포트 8080)
│  ├─ pom.xml         Maven 의존성 / 빌드 설정
│  └─ src/main
│     ├─ resources    application.yaml (DB, JWT 설정)
│     └─ java/com/todo/demo
│        ├─ config       SecurityConfig (CORS, 인증 규칙)
│        ├─ controller   UserController, TaskController
│        ├─ dto          요청/응답 DTO
│        ├─ model        User, Task (엔티티)
│        ├─ repository   Spring Data JPA 리포지토리
│        ├─ security     JwtProvider, JwtAuthenticationFilter
│        └─ service      비즈니스 로직
└─ frontend           React + Vite (포트 5173)
   ├─ index.html      화면의 시작 HTML
   ├─ package.json    의존성 / npm 스크립트
   └─ src
      ├─ main.tsx     React 시작점
      ├─ App.tsx      로그인 상태 관리, 화면 전환
      ├─ api          http.ts(토큰 처리), taskApi.ts, userApi.ts
      ├─ components   AuthForm, TaskForm, TaskItem
      └─ types        task.ts, user.ts
```

<br />

## 🚀 시작하기

**1. 데이터베이스 만들기** (테이블은 자동 생성되지만 스키마는 직접 만들어야 합니다)

```sql
CREATE DATABASE IF NOT EXISTS local_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**2. 환경변수**

| 이름 | 필수 | 설명 |
|---|---|---|
| `DB_PASSWORD` | 필수 | MySQL root 비밀번호 |
| `JWT_SECRET` | 선택 | JWT 서명 키. 없으면 개발용 기본값을 사용하므로 **운영에서는 반드시 지정** |

> **JWT_SECRET 안내**
> - 토큰 서명용 비밀키이며 영문 32자 이상이어야 합니다.
> - **로컬 개발**: 지정하지 않아도 됩니다. 개발용 기본값으로 동작합니다.
> - **배포(실서비스)**: 반드시 직접 만든 값을 환경변수로 지정하세요. 기본값은 공개돼 있어서 그대로 쓰면 누구나 가짜 로그인 토큰을 만들 수 있습니다.
> - 키는 README, 채팅, Git에 적지 마세요.
>
> 임의의 키를 만드는 예 (Git Bash):
>
> ```bash
> openssl rand -base64 48 | tr -d '\n'
> ```
>
> 만든 값을 서버의 환경변수로 지정합니다.
>
> ```bash
> export JWT_SECRET='만든_값'
> ```
>
> PowerShell에서는 다음과 같이 합니다.
>
> ```powershell
> -join ((48..57)+(65..90)+(97..122) | Get-Random -Count 48 | ForEach-Object {[char]$_})
> $env:JWT_SECRET = "만든_값"
> ```

**3. 실행**

```bash
# 백엔드 (http://localhost:8080)
cd backend
./mvnw spring-boot:run

# 프론트엔드 (http://localhost:5173)
cd frontend
npm install
npm run dev
```

<br />

## 🔧 설정 메모

**1. 백엔드는 Java 17 이상으로 실행합니다.** `java -version`이 17 미만이면
Maven이 `invalid flag: --release` 또는 `UnsupportedClassVersionError ... class file version 61.0` 오류로 실패합니다.
`JAVA_HOME`이 JDK 17 이상을 가리키는지 확인하세요.

**2. 환경변수는 실행하는 곳에 지정합니다.** 터미널에서 지정한 값은 그 터미널 창에서만 유지되며,
IDE에서 실행할 때는 IDE의 실행 설정에 따로 지정해야 합니다.

```bash
# macOS / Linux / Git Bash
export DB_PASSWORD='본인_MySQL_비밀번호'
./mvnw spring-boot:run
```

```powershell
# PowerShell
$env:DB_PASSWORD = "본인_MySQL_비밀번호"
.\mvnw.cmd spring-boot:run
```

**3. `mvn`이 아니라 Maven Wrapper(`mvnw`)를 사용합니다.** Maven 버전은
`backend/.mvn/wrapper/maven-wrapper.properties`에 고정되어 있어서, 처음 실행할 때 해당 버전을 자동으로 내려받습니다.
IDE를 사용한다면 Maven 실행 설정도 Wrapper를 쓰도록 맞추세요.

**4. 테스트는 DB가 필요합니다.** `DemoApplicationTests`는 애플리케이션 전체를 띄우므로, DB에 접속할 수 없거나
계정 정보가 틀리면 `mvnw install`이 `Access denied` 오류로 실패합니다. 건너뛰려면 `-DskipTests`를 붙이세요.

**5. 서버는 두 개입니다.** 백엔드(8080)와 프론트엔드(5173)는 서로 다른 서버이므로 각각 별도의 터미널 창이 필요합니다.

**6. 처음 `spring-boot:run`을 실행하면** 플러그인 라이브러리를 내려받느라 시간이 걸립니다. 한 번만 받으면 됩니다.

<br />

## 🤔 기술적 이슈와 해결 과정

* **Java 버전 불일치 (`UnsupportedClassVersionError`, `invalid flag: --release`)**
    * 증상: 터미널에서 `./mvnw spring-boot:run`을 실행하면 `class file version 61.0 ... up to 52.0` 오류로 실패
    * 원인: PC의 기본 `JAVA_HOME`이 Java 8이라서 Java 17로 만든 Spring Boot 플러그인을 읽지 못함
    * 해결: 실행하는 터미널 창마다 `JAVA_HOME`을 JDK 17로 지정하고, IDE를 쓴다면 프로젝트 SDK도 17로 설정
* **Maven 버전 충돌 (`ArtifactHandlerManager` Guice 오류, `release version 5 not supported`)**
    * 증상: IDE에서 Maven 프로젝트를 불러올 때 오류 발생
    * 원인: Maven Wrapper가 가리키던 Maven 3.10.2를 IDE가 제대로 실행하지 못함
    * 해결: `maven-wrapper.properties`의 버전을 3.9.11로 고정하고, IDE의 Maven 설정도 Wrapper를 쓰도록 맞춰 IDE와 터미널이 같은 Maven을 쓰게 함
* **CORS 오류**
    * 증상: 프론트(5173)에서 백엔드(8080)를 호출하면 브라우저가 응답을 막음
    * 원인: 포트가 다르면 서로 다른 출처로 취급되고, 브라우저가 먼저 보내는 `OPTIONS` 요청도 인증에 걸림
    * 해결: `SecurityConfig`에서 `localhost:5173`만 허용하는 CORS 설정을 만들고 `OPTIONS` 요청은 `permitAll`
* **액세스 토큰 만료 처리 (401 자동 재발급)**
    * 문제: 액세스 토큰(15분)이 만료되면 사용자가 갑자기 로그아웃되는 문제
    * 해결: `api/http.ts`의 공통 `request()`가 401을 받으면 리프레시 토큰으로 `/user/refresh`를 호출하고 원래 요청을 한 번만 재시도. 동시에 여러 요청이 401을 받아도 재발급은 한 번만 하도록 진행 중인 요청을 공유하고, 로그인 / 가입 / 재발급 요청은 재시도 대상에서 제외
    * 보안: 리프레시 토큰은 DB에도 저장해서 로그아웃하면 즉시 무효화하고, 재발급 때마다 새 값으로 교체
* **`useEffect` 무한 요청 방지**
    * 증상: [참고한 Todo 앱](https://github.com/shim369/React-TypeScript-SpringBoot-Todo-App)에서 `useEffect(..., [tasks])`가 목록을 바꿀 때마다 다시 실행되어 `getAll` 요청이 끝없이 반복됨 (네트워크 탭에서 20초에 1,400여 건)
    * 해결: 의존성 배열을 정리하고, 추가 / 수정 / 삭제가 끝난 뒤에만 `loadTasks()`로 목록을 다시 불러오도록 설계
* **프론트엔드 빌드 도구: Create React App 대신 Vite 선택**
    * 배경: 참고한 Todo 앱은 CRA(포트 3000)를 사용. CRA는 오래된 TypeScript(3.9)에 묶여 IDE 경고(`TS17004`)가 계속 남았고, 새 기능 추가 없이 사실상 유지보수가 중단된 상태
    * 선택 이유: 개발 서버 시작과 수정 반영이 빠르고, `vite.config.ts` 한 파일로 설정이 열려 있으며, 의존성이 가볍고 유지보수가 활발함
    * 차이점: 실행 명령 `npm start` → `npm run dev`, 포트 3000 → 5173, 엔트리 `src/index.tsx` → `src/main.tsx`와 루트 `index.html`, 환경변수 `REACT_APP_*` → `VITE_*`
    * 주의: 사용 중인 Node 18에서는 `vite@5`를 사용해야 함 (최신 Vite는 더 높은 Node 버전을 요구)

<br />

## 📚 참고

- [shim369/React-TypeScript-SpringBoot-Todo-App](https://github.com/shim369/React-TypeScript-SpringBoot-Todo-App): 이 프로젝트를 만들 때 구조(`frontend/` + `backend/`)와 API 설계를 참고한 오픈소스 Todo 앱입니다.
  이 프로젝트는 그 위에 JWT 인증(회원가입 / 로그인 / 토큰 재발급)과 사용자별 할 일 관리를 직접 추가했고, 프론트엔드 빌드 도구(CRA → Vite)와 Spring Boot 버전(3.2 → 4.2)도 다릅니다. 백엔드 빌드 도구는 둘 다 Maven입니다.

<br />

## 💁‍♂️ 프로젝트 정보

<!-- 기간, 팀원 등을 채워 주세요 -->
- 프로젝트 기간:
- 작성자:
