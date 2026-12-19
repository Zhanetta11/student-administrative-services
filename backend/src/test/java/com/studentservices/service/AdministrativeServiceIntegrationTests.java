package com.studentservices.service;

import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser(roles = "STUDENT")
class AdministrativeServiceIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AdministrativeServiceRepository administrativeServiceRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    private Department department;
    private AdministrativeService activeService;
    private AdministrativeService inactiveService;

    @BeforeEach
    void createServices() {
        department = new Department();
        department.setName("Test Department");
        departmentRepository.save(department);

        activeService = createService("Transcript", true);
        createService("Certificate", true);
        inactiveService = createService("Archived Service", false);
    }

    @Test
    void studentSeesOnlyActiveServicesSortedByName() throws Exception {
        mockMvc.perform(get("/api/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Certificate", "Transcript")))
                .andExpect(jsonPath("$[0].department.name").value("Test Department"));
    }

    @Test
    void studentOpensActiveService() throws Exception {
        mockMvc.perform(get("/api/services/{id}", activeService.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(activeService.getId()))
                .andExpect(jsonPath("$.name").value("Transcript"))
                .andExpect(jsonPath("$.description").value("Transcript description"))
                .andExpect(jsonPath("$.department.id").value(department.getId()));
    }

    @Test
    void inactiveAndUnknownServicesAreNotFound() throws Exception {
        expectError("/api/services/" + inactiveService.getId(), 404);
        expectError("/api/services/0", 404);
    }

    @Test
    void nonNumericIdIsRejected() throws Exception {
        expectError("/api/services/abc", 400);
    }

    @Test
    @WithAnonymousUser
    void anonymousUserCannotViewCatalog() throws Exception {
        expectError("/api/services", 401);
        expectError("/api/services/" + activeService.getId(), 401);
    }

    private void expectError(String url, int expectedStatus) throws Exception {
        mockMvc.perform(get(url))
                .andExpect(status().is(expectedStatus))
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON));
    }

    private AdministrativeService createService(String name, boolean active) {
        AdministrativeService service = new AdministrativeService();
        service.setName(name);
        service.setDescription(name + " description");
        service.setDepartment(department);
        service.setActive(active);
        return administrativeServiceRepository.save(service);
    }
}
