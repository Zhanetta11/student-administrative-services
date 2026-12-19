package com.studentservices.auth;

import com.jayway.jsonpath.JsonPath;
import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
import com.studentservices.security.CustomUserDetails;
import com.studentservices.user.Role;
import com.studentservices.user.User;
import com.studentservices.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthIntegrationTests {

    private static final String PASSWORD = "test-password";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User student;
    private User staff;
    private User admin;

    @BeforeEach
    void createUsers() {
        Department department = new Department();
        department.setName("Test Department");
        departmentRepository.save(department);

        student = createUser("student@test.local", Role.STUDENT, null, true);
        staff = createUser("staff@test.local", Role.STAFF, department, true);
        admin = createUser("admin@test.local", Role.ADMIN, null, true);
        createUser("inactive@test.local", Role.STUDENT, null, false);
    }

    @Test
    void completeSessionFlowWithRealCsrfTokens() throws Exception {
        MockHttpSession session = new MockHttpSession();
        String tokenBeforeLogin = fetchCsrfToken(session);
        String sessionIdBeforeLogin = session.getId();

        mockMvc.perform(post("/api/auth/login")
                        .session(session)
                        // A browser sends the session id in a cookie; MockMvc needs it set explicitly.
                        .with(request -> {
                            request.setRequestedSessionId(sessionIdBeforeLogin);
                            return request;
                        })
                        .header("X-CSRF-TOKEN", tokenBeforeLogin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson("staff@test.local", PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("STAFF"));

        assertNotEquals(sessionIdBeforeLogin, session.getId());

        SecurityContext context = (SecurityContext) session.getAttribute(
                HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY);
        assertNull(((CustomUserDetails) context.getAuthentication().getPrincipal()).getPassword());

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("staff@test.local"))
                .andExpect(jsonPath("$.departmentName").value("Test Department"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        mockMvc.perform(post("/api/auth/logout").session(session).header("X-CSRF-TOKEN", tokenBeforeLogin))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/auth/logout").session(session).header("X-CSRF-TOKEN", fetchCsrfToken(session)))
                .andExpect(status().isNoContent());

        assertTrue(session.isInvalid());
    }

    @Test
    void emailIsCaseInsensitive() throws Exception {
        login("Student@Test.Local", PASSWORD).andExpect(status().isOk());
    }

    @Test
    void failedLoginsReturnTheSameError() throws Exception {
        String wrongPassword = failedLoginBody("student@test.local", "wrong-password");
        String unknownEmail = failedLoginBody("unknown@test.local", PASSWORD);
        String inactiveUser = failedLoginBody("inactive@test.local", PASSWORD);

        assertEquals(wrongPassword, unknownEmail);
        assertEquals(wrongPassword, inactiveUser);
    }

    @Test
    void invalidLoginFormReturnsFieldErrors() throws Exception {
        login("not-an-email", "")
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Validation failed"))
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists());
    }

    @Test
    void malformedJsonIsRejected() throws Exception {
        mockMvc.perform(post("/api/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    void loginWithoutCsrfTokenIsForbidden() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson("student@test.local", PASSWORD)))
                .andExpect(status().isForbidden())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("CSRF token is missing or invalid"));
    }

    @Test
    void anonymousUserReceivesUnauthorized() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Authentication is required"));
    }

    // These endpoints do not exist: 404 means that the security rules let the request through.
    @Test
    void roleSpecificUrlsAreRestricted() throws Exception {
        expectStatus("/api/admin/unknown", student, 403);
        expectStatus("/api/admin/unknown", staff, 403);
        expectStatus("/api/admin/unknown", admin, 404);

        expectStatus("/api/staff/unknown", student, 403);
        expectStatus("/api/staff/unknown", admin, 403);
        expectStatus("/api/staff/unknown", staff, 404);
    }

    private void expectStatus(String url, User account, int expectedStatus) throws Exception {
        mockMvc.perform(get(url).with(user(new CustomUserDetails(account))))
                .andExpect(status().is(expectedStatus))
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON));
    }

    private String failedLoginBody(String email, String password) throws Exception {
        return login(email, password)
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Invalid email or password"))
                .andReturn().getResponse().getContentAsString();
    }

    private ResultActions login(String email, String password) throws Exception {
        return mockMvc.perform(post("/api/auth/login").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginJson(email, password)));
    }

    private String fetchCsrfToken(MockHttpSession session) throws Exception {
        String body = mockMvc.perform(get("/api/auth/csrf").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.headerName").value("X-CSRF-TOKEN"))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    private String loginJson(String email, String password) {
        return "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password);
    }

    private User createUser(String email, Role role, Department department, boolean active) {
        User user = new User();
        user.setFirstName("Test");
        user.setLastName("User");
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(PASSWORD));
        user.setRole(role);
        user.setDepartment(department);
        user.setActive(active);
        return userRepository.save(user);
    }
}