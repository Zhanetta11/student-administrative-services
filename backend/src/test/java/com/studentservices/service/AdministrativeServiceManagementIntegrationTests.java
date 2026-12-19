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
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.is;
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
class AdministrativeServiceManagementIntegrationTests {

    private static final String URL = "/api/admin/services";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AdministrativeServiceRepository administrativeServiceRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    private Department registrar;
    private Department finance;
    private AdministrativeService transcript;
    private AdministrativeService archived;

    @BeforeEach
    void createServices() {
        registrar = createDepartment("Registrar");
        finance = createDepartment("Finance");
        transcript = createService("Transcript", true);
        archived = createService("Archived", false);
    }

    @Test
    void adminViewsActiveAndInactiveServices() throws Exception {
        mockMvc.perform(get(URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Archived", "Transcript")))
                .andExpect(jsonPath("$[*].active", contains(false, true)))
                .andExpect(jsonPath("$[0].department.name").value("Registrar"));

        mockMvc.perform(get(URL + "/{id}", archived.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
    }

    @Test
    void createdServiceAppearsInCatalog() throws Exception {
        send(post(URL), " Certificate ", " Proof of enrollment. ", registrar.getId())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.name").value("Certificate"))
                .andExpect(jsonPath("$.description").value("Proof of enrollment."))
                .andExpect(jsonPath("$.active").value(true));

        expectCatalog("Certificate", "Transcript");
    }

    @Test
    void adminEditsService() throws Exception {
        send(put(URL + "/{id}", transcript.getId()), "Official Transcript", " ", registrar.getId())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(transcript.getId()))
                .andExpect(jsonPath("$.name").value("Official Transcript"))
                .andExpect(jsonPath("$.description").isEmpty())
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    void serviceCannotBeMovedToAnotherDepartment() throws Exception {
        send(put(URL + "/{id}", transcript.getId()), "Moved", null, finance.getId())
                .andExpect(status().isConflict());

        mockMvc.perform(get(URL + "/{id}", transcript.getId()))
                .andExpect(jsonPath("$.name").value("Transcript"))
                .andExpect(jsonPath("$.department.id").value(registrar.getId()));
    }

    @Test
    void deactivatedServiceIsHiddenUntilActivatedAgain() throws Exception {
        for (int attempt = 0; attempt < 2; attempt++) {
            change("deactivate", transcript.getId())
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.active").value(false));
        }
        expectCatalog();
        mockMvc.perform(get("/api/services/{id}", transcript.getId())).andExpect(status().isNotFound());

        change("activate", transcript.getId())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(true));
        expectCatalog("Transcript");
    }

    @Test
    void duplicateNamesAreRejectedWithinDepartment() throws Exception {
        send(post(URL), " transcript ", null, registrar.getId()).andExpect(status().isConflict());
        send(post(URL), "ARCHIVED", null, registrar.getId()).andExpect(status().isConflict());
        send(put(URL + "/{id}", transcript.getId()), "archived", null, registrar.getId())
                .andExpect(status().isConflict());
        assertEquals(2, administrativeServiceRepository.count());

        send(put(URL + "/{id}", transcript.getId()), "TRANSCRIPT", null, registrar.getId())
                .andExpect(status().isOk());
        send(post(URL), "Transcript", null, finance.getId()).andExpect(status().isCreated());
    }

    @Test
    void invalidFieldsAreRejected() throws Exception {
        send(post(URL), " ", "d".repeat(2001), null)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.description").exists())
                .andExpect(jsonPath("$.errors.departmentId").exists());
        send(put(URL + "/{id}", transcript.getId()), "n".repeat(201), null, registrar.getId())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").exists());
    }

    @Test
    void unknownRecordsAreNotFound() throws Exception {
        mockMvc.perform(get(URL + "/0")).andExpect(status().isNotFound());
        send(put(URL + "/0"), "Unknown", null, registrar.getId()).andExpect(status().isNotFound());
        send(post(URL), "Unknown", null, 0L).andExpect(status().isNotFound());
        change("activate", 0L).andExpect(status().isNotFound());
        change("deactivate", 0L).andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void studentCannotManageServices() throws Exception {
        expectAccessDenied(403);
    }

    @Test
    @WithMockUser(roles = "STAFF")
    void staffCannotManageServices() throws Exception {
        expectAccessDenied(403);
    }

    @Test
    @WithAnonymousUser
    void anonymousUserCannotManageServices() throws Exception {
        expectAccessDenied(401);
    }

    @Test
    void changesRequireCsrfToken() throws Exception {
        String body = body("Certificate", null, registrar.getId());
        mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isForbidden());
        mockMvc.perform(put(URL + "/{id}", transcript.getId()).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isForbidden());
        mockMvc.perform(post(URL + "/{id}/deactivate", transcript.getId())).andExpect(status().isForbidden());
    }

    private void expectAccessDenied(int expectedStatus) throws Exception {
        mockMvc.perform(get(URL)).andExpect(status().is(expectedStatus));
        mockMvc.perform(get(URL + "/{id}", transcript.getId())).andExpect(status().is(expectedStatus));
        send(post(URL), "Certificate", null, registrar.getId()).andExpect(status().is(expectedStatus));
        send(put(URL + "/{id}", transcript.getId()), "Renamed", null, registrar.getId())
                .andExpect(status().is(expectedStatus));
        change("activate", archived.getId()).andExpect(status().is(expectedStatus));
        change("deactivate", transcript.getId()).andExpect(status().is(expectedStatus));
    }

    private void expectCatalog(String... names) throws Exception {
        mockMvc.perform(get("/api/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", is(List.of(names))));
    }

    private ResultActions change(String action, Long id) throws Exception {
        return mockMvc.perform(post(URL + "/{id}/" + action, id).with(csrf()));
    }

    private ResultActions send(
            MockHttpServletRequestBuilder request,
            String name,
            String description,
            Long departmentId
    ) throws Exception {
        return mockMvc.perform(request.with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body(name, description, departmentId)));
    }

    private String body(String name, String description, Long departmentId) {
        return """
                {"name": "%s", "description": %s, "departmentId": %s}
                """.formatted(name, description == null ? null : '"' + description + '"', departmentId);
    }

    private Department createDepartment(String name) {
        Department department = new Department();
        department.setName(name);
        return departmentRepository.save(department);
    }

    private AdministrativeService createService(String name, boolean active) {
        AdministrativeService service = new AdministrativeService();
        service.setName(name);
        service.setDescription(name + " description");
        service.setDepartment(registrar);
        service.setActive(active);
        return administrativeServiceRepository.save(service);
    }
}
