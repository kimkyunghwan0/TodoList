package com.todo.demo;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// 할 일 입력 검증과 오류 응답 형식 확인 (기본 프로파일 local = H2 메모리 DB라서 MySQL 없이 실행됨)
@SpringBootTest
@AutoConfigureMockMvc
class ValidationApiTests {

    @Autowired
    MockMvc mvc;

    private static String signupJson(String id, String pw, String name) {
        return "{\"userId\":\"" + id + "\",\"password\":\"" + pw + "\",\"userName\":\"" + name + "\"}";
    }

    @Test
    void 깨진_JSON은_400이다() throws Exception {
        mvc.perform(post("/user/signup").contentType(MediaType.APPLICATION_JSON).content("{깨짐"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("요청 형식이 올바르지 않습니다."));
    }

    @Test
    void 로그인하지_않고_할_일에_접근하면_401이다() throws Exception {
        mvc.perform(get("/task/getAll")).andExpect(status().isUnauthorized());
    }

    @Test
    void 할_일_검증과_404_응답() throws Exception {
        mvc.perform(post("/user/signup").contentType(MediaType.APPLICATION_JSON)
                .content(signupJson("taskuser", "123456", "할일")));
        String res = mvc.perform(post("/user/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":\"taskuser\",\"password\":\"123456\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String token = res.replaceAll(".*\"accessToken\":\"([^\"]+)\".*", "$1");
        String auth = "Bearer " + token;

        // 제목이 비면 400
        mvc.perform(post("/task/add").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"  \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.title").value("제목을 입력하세요."));

        // 정상 추가
        mvc.perform(post("/task/add").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"공부\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("공부"));

        // 없는 할 일은 404 + 메시지
        mvc.perform(get("/task/get/999").header("Authorization", auth))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("할 일을 찾을 수 없습니다."));
    }

    @Test
    void 완료_여부는_기본_false이고_수정으로_바꾼다() throws Exception {
        mvc.perform(post("/user/signup").contentType(MediaType.APPLICATION_JSON)
                .content(signupJson("doneuser", "123456", "완료")));
        String res = mvc.perform(post("/user/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":\"doneuser\",\"password\":\"123456\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String auth = "Bearer " + res.replaceAll(".*\"accessToken\":\"([^\"]+)\".*", "$1");

        // 추가하면 done='0'(요청에 '1'을 실어도 무시), taskNo는 사용자별 1번부터
        mvc.perform(post("/task/add").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"운동\",\"done\":\"1\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.taskNo").value(1))
                .andExpect(jsonPath("$.done").value("0"));

        // done='1'로 수정
        mvc.perform(put("/task/update/1").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"운동\",\"done\":\"1\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.done").value("1"));

        // done을 보내지 않고 제목만 수정하면 완료 여부는 그대로
        mvc.perform(put("/task/update/1").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"운동하기\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("운동하기"))
                .andExpect(jsonPath("$.done").value("1"));
    }

    @Test
    void 마감일_우선순위_메모와_등록시각() throws Exception {
        mvc.perform(post("/user/signup").contentType(MediaType.APPLICATION_JSON)
                .content(signupJson("coluser", "123456", "컬럼")));
        String res = mvc.perform(post("/user/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":\"coluser\",\"password\":\"123456\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String auth = "Bearer " + res.replaceAll(".*\"accessToken\":\"([^\"]+)\".*", "$1");

        // 값 없이 추가하면 우선순위는 보통('2'), 등록 시각은 서버가 넣음
        mvc.perform(post("/task/add").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"기본\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.priority").value("2"))
                .andExpect(jsonPath("$.dueDate").doesNotExist())
                .andExpect(jsonPath("$.createdAt").exists());

        // 값을 넣어 추가
        mvc.perform(post("/task/add").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"보고서\",\"dueDate\":\"2026-12-31\",\"priority\":\"1\",\"content\":\"금요일까지\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dueDate").value("2026-12-31"))
                .andExpect(jsonPath("$.priority").value("1"))
                .andExpect(jsonPath("$.content").value("금요일까지"));

        // 수정해도 등록 시각은 그대로
        String before = mvc.perform(get("/task/get/2").header("Authorization", auth))
                .andReturn().getResponse().getContentAsString();
        mvc.perform(put("/task/update/2").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"보고서 수정\",\"priority\":\"3\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.priority").value("3"))
                .andExpect(jsonPath("$.dueDate").doesNotExist());
        String after = mvc.perform(get("/task/get/2").header("Authorization", auth))
                .andReturn().getResponse().getContentAsString();
        org.junit.jupiter.api.Assertions.assertEquals(
                before.replaceAll(".*\"createdAt\":\"([^\"]+)\".*", "$1"),
                after.replaceAll(".*\"createdAt\":\"([^\"]+)\".*", "$1"));

        // 마감일은 등록일(오늘)보다 이전일 수 없음: 추가도 수정도 400, 같은 날은 허용
        mvc.perform(post("/task/add").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"x\",\"dueDate\":\"2000-01-01\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.dueDate").exists());
        mvc.perform(put("/task/update/2").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"x\",\"dueDate\":\"2000-01-01\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.dueDate").exists());
        mvc.perform(post("/task/add").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"오늘 마감\",\"dueDate\":\"" + java.time.LocalDate.now() + "\"}"))
                .andExpect(status().isOk());

        // 잘못된 우선순위는 400
        mvc.perform(post("/task/add").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"x\",\"priority\":\"9\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.priority").exists());
    }
}
