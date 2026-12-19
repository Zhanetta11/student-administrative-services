package com.studentservices.department;

import com.studentservices.service.AdministrativeService;
import com.studentservices.service.AdministrativeServiceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser(roles = "ADMIN")
class DepartmentManagementIntegrationTests {

    private static final String URL = "/api/admin/departments";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private AdministrativeServiceRepository administrativeServiceRepository;

    private Department finance;

    @BeforeEach
    void createDepartments() {
        departmentRepository.save(department("Library"));
        finance = departmentRepository.save(department("Finance"));
    }

    @Test
    void adminViewsDepartmentsSortedByName() throws Exception {
        mockMvc.perform(get(URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Finance", "Library")));

        mockMvc.perform(get(URL + "/{id}", finance.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Finance"));
    }

    @Test
    void adminCreatesDepartment() throws Exception {
        send(post(URL), "  Career Center ", " Internships and employment. ")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.name").value("Career Center"))
                .andExpect(jsonPath("$.description").value("Internships and employment."));

        assertEquals(3, departmentRepository.count());
    }

    @Test
    void renamedDepartmentKeepsItsServices() throws Exception {
        AdministrativeService service = new AdministrativeService();
        service.setName("Tuition Statement");
        service.setDepartment(finance);
        administrativeServiceRepository.save(service);

        send(put(URL + "/{id}", finance.getId()), "Finance Office", " ")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(finance.getId()))
                .andExpect(jsonPath("$.name").value("Finance Office"))
                .andExpect(jsonPath("$.description").value(nullValue()));

        mockMvc.perform(get("/api/services/{id}", service.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department.id").value(finance.getId()))
                .andExpect(jsonPath("$.department.name").value("Finance Office"));
    }

    @Test
    void duplicateNamesAreRejectedRegardlessOfCase() throws Exception {
        send(post(URL), " finance ", null).andExpect(status().isConflict());
        send(put(URL + "/{id}", finance.getId()), "LIBRARY", null).andExpect(status().isConflict());

        send(put(URL + "/{id}", finance.getId()), "FINANCE", null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("FINANCE"));
        assertEquals(2, departmentRepository.count());
    }

    @Test
    void invalidFieldsAreRejected() throws Exception {
        send(post(URL), " ", null)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").exists());
        send(put(URL + "/{id}", finance.getId()), "n".repeat(151), "d".repeat(2001))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.description").exists());
    }

    @Test
    void unknownDepartmentIsNotFound() throws Exception {
        mockMvc.perform(get(URL + "/0")).andExpect(status().isNotFound());
        send(put(URL + "/0"), "Unknown", null).andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotManageDepartments() throws Exception {
        expectAccessDenied(403);
    }

    @Test
    @WithMockUser(roles = "STAFF")
    void staffCannotManageDepartments() throws Exception {
        expectAccessDenied(403);
    }

    @Test
    @WithAnonymousUser
    void anonymousUserCannotManageDepartments() throws Exception {
        expectAccessDenied(401);
    }

    @Test
    void changesRequireCsrfToken() throws Exception {
        String body = body("Career Center", null);
        mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isForbidden());
        mockMvc.perform(put(URL + "/{id}", finance.getId()).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isForbidden());
    }

    private void expectAccessDenied(int expectedStatus) throws Exception {
        mockMvc.perform(get(URL)).andExpect(status().is(expectedStatus));
        mockMvc.perform(get(URL + "/{id}", finance.getId())).andExpect(status().is(expectedStatus));
        send(post(URL), "Career Center", null).andExpect(status().is(expectedStatus));
        send(put(URL + "/{id}", finance.getId()), "Renamed", null).andExpect(status().is(expectedStatus));
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String name, String description)
            throws Exception {
        return mockMvc.perform(request.with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body(name, description)));
    }

    private String body(String name, String description) {
        return """
                {"name": "%s", "description": %s}
                """.formatted(name, description == null ? null : '"' + description + '"');
    }

    private Department department(String name) {
        Department department = new Department();
        department.setName(name);
        return department;
    }
}
