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

JSP와 Spring으로 개발하던 경험을 바탕으로, React(TypeScript)와 Spring Boot REST API 구조를 익히려고 만든 Todo 앱이다.
프론트엔드(`frontend/`)와 백엔드(`backend/`)를 한 저장소에서 관리하고, 회원가입 / 로그인 후 **내 할 일만** 추가, 조회, 수정, 삭제하고 완료 체크를 할 수 있다.

- BCrypt로 암호화한 비밀번호로 회원가입 / 로그인
- Access 토큰 + Refresh 토큰 (`401`이 나면 프론트엔드가 자동으로 갱신)
- 할 일은 사용자별로 관리: 각 사용자는 자기 할 일만 보고 수정할 수 있음
- 완료 체크(체크박스, 취소선)와 전체 / 진행 중 / 완료 필터. 전체 탭은 진행 중과 완료를 나눠서 묶어 보여 주고, 묶음은 접을 수 있다
- 마감일(지나면 빨간색), 우선순위(높음 / 보통 / 낮음), 메모, 등록 시각 저장
- 번호순 / 최신순 / 마감일순 / 우선순위순 정렬

<br />

## 🖼️ 화면 구성

<table>
  <tr>
    <th align="center">로그인</th>
    <th align="center">회원가입</th>
    <th align="center">할 일 목록</th>
  </tr>
  <tr>
    <td><img src="screenshot/login.png" alt="로그인" width="280" /></td>
    <td><img src="screenshot/register.png" alt="회원가입" width="280" /></td>
    <td><img src="screenshot/list.png" alt="할 일 목록" width="400" /></td>
  </tr>
</table>

<br />

## 🗂️ APIs

공개 경로는 `/user/signup`, `/user/login`, `/user/refresh`이고, 나머지는 `Authorization: Bearer <access token>` 헤더가 필요하다.

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/user/signup` | 회원가입 |
| POST | `/user/login` | 로그인 (토큰 발급) |
| POST | `/user/refresh` | Access 토큰 재발급 |
| POST | `/user/logout` | 로그아웃 |
| GET | `/user/me` | 현재 사용자 조회 |
| GET | `/task/getAll` | 내 할 일 목록 |
| GET | `/task/get/{taskNo}` | 할 일 하나 조회 |
| POST | `/task/add` | 할 일 추가 |
| PUT | `/task/update/{taskNo}` | 할 일 수정 (`done`에 `'1'`(완료) / `'0'`(진행 중)을 보내면 완료 여부 변경, 보내지 않으면 유지. 마감일, 우선순위, 메모는 보낸 값으로 덮어씀) |
| DELETE | `/task/delete/{taskNo}` | 할 일 삭제 |

CORS는 `http://localhost:5173`, `http://127.0.0.1:5173`만 허용했다.

할 일 API의 오류 응답은 항상 같은 모양이다. 입력 검증에 실패하면 `errors`에 필드별 오류가 함께 들어온다.

```json
{ "message": "제목을 입력하세요.", "errors": { "title": "제목을 입력하세요." } }
```

<br />

## ⚙ 기술 스택

| 구분 | 기술 |
|---|---|
| Frontend | React / TypeScript / Vite |
| Backend | Java 17 / Spring Boot 4.2 / Spring Data JPA / Spring Security (JWT) / Lombok |
| Database | 로컬 H2 (메모리) / 서버 MySQL 8.0 |
| Build | Maven Wrapper (Maven 3.9.11, 자동 다운로드) / npm |

<br />

## 🛠️ 프로젝트 구조

```
demo
├─ backend            Spring Boot (포트 8080)
│  ├─ pom.xml         Maven 의존성 / 빌드 설정
│  └─ src/main
│     ├─ resources    application.yaml (공통), application-local.yaml (H2), application-prod.yaml (MySQL)
│     └─ java/com/todo/demo
│        ├─ config       SecurityConfig (CORS, 인증 규칙)
│        ├─ controller   UserController, TaskController
│        ├─ dto          요청/응답 DTO (입력 검증 어노테이션 포함)
│        ├─ exception    GlobalExceptionHandler (오류 응답 통일), ApiException (404 / 400)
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
      ├─ components   AuthForm, TaskForm, TaskItem, TaskFields (마감일, 우선순위, 메모 입력)
      └─ types        task.ts, user.ts
```

<br />

## ⚠️ 운영(서버) 배포 전 필독

> ### 🚨 `ddl-auto: create` / `create-drop`은 운영에서 절대 쓰지 않는다
> 시작할 때 **기존 테이블을 삭제**해서 운영 데이터가 전부 사라진다.
> 이 두 값은 `application-local.yaml`(H2 메모리 DB)에서만 썼다.

**서버에 올릴 때 확인할 것**

- [ ] `application.yaml`의 `spring.profiles.default`를 `prod`로 바꿨는가 (`local`로 두면 H2로 실행되어 재시작할 때마다 데이터가 사라진다)
- [ ] `DB_PASSWORD`, `JWT_SECRET`을 환경변수로 지정했는가 (`prod`는 `JWT_SECRET` 기본값이 없어서, 지정하지 않으면 개발용 키로 대신 뜨지 않는다)
- [ ] `application-prod.yaml`의 `ddl-auto`를 `validate` 또는 `none`으로 바꾸고, 테이블은 SQL(또는 Flyway 같은 마이그레이션 도구)로 만들었는가

<br />

## 🚀 시작하기

**0. 실행 환경(프로파일)**: DB 설치가 필요 없는 **로컬(H2 메모리 DB)** 과 **MySQL**을 프로파일로 나눴고, 쓸 프로파일은 `application.yaml`을 직접 고쳐서 정한다.

| 프로파일 | DB | 지정 방법 | 설정 파일 |
|---|---|---|---|
| `local` | H2 (메모리, 종료하면 데이터 삭제) | `spring.profiles.default: local` | `application-local.yaml` |
| `prod` | MySQL | `spring.profiles.default: prod` | `application-prod.yaml` |

```yaml
# backend/src/main/resources/application.yaml
spring:
  profiles:
    default: prod   # local(H2) 또는 prod(MySQL)
```

로컬(H2)로만 실행한다면 아래 1, 2번(MySQL, `DB_PASSWORD`)은 건너뛰어도 된다. 기본 프로파일을 `prod`로 두면 테스트(`mvnw install`)도 MySQL에 접속하므로, DB 없이 테스트하려면 `local`로 바꾸거나 `SPRING_PROFILES_ACTIVE=local ./mvnw test`처럼 한 번만 덮어쓴다.

**1. 데이터베이스 만들기** (`prod`용. 테이블은 자동 생성되지만 스키마는 직접 만들어야 한다)

```sql
CREATE DATABASE IF NOT EXISTS local_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**2. 환경변수**

| 이름 | 필수 | 설명 |
|---|---|---|
| `DB_PASSWORD` | `prod`에서 필수 | MySQL root 비밀번호 |
| `JWT_SECRET` | `local` 선택 / `prod` 필수 | JWT 서명 키. `local`은 없으면 개발용 기본값을 쓰고, `prod`는 기본값이 없어 반드시 지정해야 함 |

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

Windows에서 개발하면서 정리한 내용이다.

**1. 백엔드는 Java 17 이상으로 실행한다.** `java -version`이 17 미만이면
Maven이 `invalid flag: --release` 또는 `UnsupportedClassVersionError ... class file version 61.0` 오류로 실패한다.
`JAVA_HOME`이 JDK 17 이상을 가리키는지 먼저 확인한다.

**2. 환경변수는 실행하는 곳에 지정한다.** 터미널에서 지정한 값은 그 터미널 창에서만 유지되고,
IDE에서 실행할 때는 IDE의 실행 설정에 따로 넣어야 한다. 아래는 MySQL(`prod`)로 실행하는 예다 (프로파일은 환경변수가 아니라 `application.yaml`에서 정한다).

```bash
# macOS / Linux / Git Bash
export DB_PASSWORD='본인_MySQL_비밀번호'
export JWT_SECRET="$(openssl rand -base64 32)"    # 키 만들기: openssl rand -base64 32
```

```powershell
# PowerShell
$env:DB_PASSWORD = "본인_MySQL_비밀번호"
$bytes = New-Object byte[] 32; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); $env:JWT_SECRET = [Convert]::ToBase64String($bytes) 
```

**3. `mvn`이 아니라 Maven Wrapper(`mvnw`)를 쓴다.** PC에 설치된 Maven과 상관없이 프로젝트에 적힌 버전으로 실행하려고 그렇게 했다.
버전은 `backend/.mvn/wrapper/maven-wrapper.properties`에 고정돼 있고, 처음 실행할 때 해당 버전을 자동으로 내려받는다.
IDE의 Maven 실행 설정도 Wrapper를 쓰도록 맞췄다.

**4. 테스트는 기본 프로파일을 따른다.** `spring.profiles.default`가 `local`이면 H2(메모리 DB)로 실행돼서 MySQL 없이도 `mvnw install`이 통과한다.
`prod`로 두면 MySQL 접속 정보(`DB_PASSWORD`, `JWT_SECRET`)가 있어야 한다.

**5. 서버는 두 개다.** 백엔드(8080)와 프론트엔드(5173)는 서로 다른 서버라서 터미널 창이 각각 필요하다.

**6. 처음 `spring-boot:run`을 실행하면** 플러그인 라이브러리를 내려받느라 시간이 걸린다. 한 번만 받으면 된다.

<br />

## 🤔 기술적 이슈와 해결 과정

* **Java 버전 불일치 (`UnsupportedClassVersionError`, `invalid flag: --release`)**
    * 증상: 터미널에서 `./mvnw spring-boot:run`을 실행하면 `class file version 61.0 ... up to 52.0` 오류로 실패했다.
    * 원인: PC의 기본 `JAVA_HOME`이 Java 8이라서 Java 17로 만든 Spring Boot 플러그인을 읽지 못했다.
    * 해결: 실행하는 터미널 창마다 `JAVA_HOME`을 JDK 17로 지정하고, IDE는 프로젝트 SDK도 17로 맞췄다.
* **Maven 버전 충돌 (`ArtifactHandlerManager` Guice 오류, `release version 5 not supported`)**
    * 증상: IDE에서 Maven 프로젝트를 불러올 때 오류가 났다.
    * 원인: Maven Wrapper가 가리키던 Maven 3.10.2를 IDE가 제대로 실행하지 못했다.
    * 해결: `maven-wrapper.properties`의 버전을 3.9.11로 고정하고, IDE의 Maven 설정도 Wrapper를 쓰게 바꿔서 IDE와 터미널이 같은 Maven을 쓰게 했다.
* **CORS 오류**
    * 증상: 프론트(5173)에서 백엔드(8080)를 호출하면 브라우저가 응답을 막았다.
    * 원인: 포트가 다르면 서로 다른 출처로 취급되고, 브라우저가 먼저 보내는 `OPTIONS` 요청도 인증에 걸렸다.
    * 해결: `SecurityConfig`에서 `localhost:5173`만 허용하는 CORS 설정을 만들고 `OPTIONS` 요청은 `permitAll`로 열었다.
* **액세스 토큰 만료 처리 (401 자동 재발급)**
    * 문제: 액세스 토큰(15분)이 만료되면 사용자가 갑자기 로그아웃되는 문제가 있었다.
    * 해결: `api/http.ts`의 공통 `request()`가 401을 받으면 리프레시 토큰으로 `/user/refresh`를 호출하고 원래 요청을 한 번만 재시도하게 했다. 동시에 여러 요청이 401을 받아도 재발급은 한 번만 하도록 진행 중인 요청을 공유하고, 로그인 / 가입 / 재발급 요청은 재시도 대상에서 뺐다.
    * 보안: 리프레시 토큰은 DB에도 저장해서 로그아웃하면 바로 무효화하고, 재발급할 때마다 새 값으로 교체한다.
* **`useEffect` 무한 요청 방지**
    * 증상: [참고한 Todo 앱](https://github.com/shim369/React-TypeScript-SpringBoot-Todo-App)에서 `useEffect(..., [tasks])`가 목록이 바뀔 때마다 다시 실행되어 `getAll` 요청이 끝없이 반복됐다. (네트워크 탭에서 20초에 1,400여 건)
    * 해결: 내 프로젝트에서는 의존성 배열을 정리하고, 추가 / 수정 / 삭제가 끝난 뒤에만 `loadTasks()`로 목록을 다시 불러오게 설계했다.
* **테스트가 DB 없이는 실패하는 문제 (H2 도입)**
    * 증상: `mvnw install`의 테스트 단계에서 `Access denied for user 'root'`로 실패했다. IDE의 실행 설정에만 `DB_PASSWORD`를 넣어 둬서, 터미널에는 값이 전달되지 않았다.
    * 해결: `application.yaml`을 프로파일로 나눠서 기본(`local`)은 H2 메모리 DB, 서버(`prod`)는 MySQL로 분리했다. 이제 테스트는 DB 없이 통과한다.

<br />

## 📚 참고

- [shim369/React-TypeScript-SpringBoot-Todo-App](https://github.com/shim369/React-TypeScript-SpringBoot-Todo-App): 이 프로젝트를 만들 때 구조(`frontend/` + `backend/`)와 API 설계를 참고한 오픈소스 Todo 앱이다.
  그 위에 JWT 인증(회원가입 / 로그인 / 토큰 재발급)과 사용자별 할 일 관리를 직접 추가했고, 프론트엔드 빌드 도구(CRA → Vite)와 Spring Boot 버전(3.2 → 4.2)도 다르다. 백엔드 빌드 도구는 둘 다 Maven이다.

<br />

## 💁‍♂️ 프로젝트 정보

<!-- 기간, 팀원 등을 채워 주세요 -->
- 프로젝트 기간:
- 작성자:
