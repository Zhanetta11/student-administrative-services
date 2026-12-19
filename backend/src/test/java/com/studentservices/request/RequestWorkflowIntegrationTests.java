package com.studentservices.request;

import com.jayway.jsonpath.JsonPath;
import com.studentservices.department.Department;
import com.studentservices.security.CustomUserDetails;
import com.studentservices.service.AdministrativeService;
import com.studentservices.user.Role;
import com.studentservices.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(RequestTestData.class)
@Transactional
class RequestWorkflowIntegrationTests {

    private static final String COMMENT = "{\"comment\":\"Please attach the missing details\"}";
    private static final String REVISION = "{\"subject\":\"Corrected\",\"description\":\"Corrected description\"}";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private RequestTestData testData;

    @Autowired
    private RequestRepository requestRepository;

    @Autowired
    private RequestHistoryRepository requestHistoryRepository;

    private AdministrativeService service;
    private AdministrativeService inactiveService;
    private User student;
    private User otherStudent;
    private User reviewer;
    private User colleague;
    private User otherDepartmentStaff;
    private User admin;

    @BeforeEach
    void createData() {
        Department department = testData.createDepartment("Test Department");
        Department otherDepartment = testData.createDepartment("Other Department");
        service = testData.createService("Certificate", department, true);
        inactiveService = testData.createService("Archived", department, false);
        student = testData.createUser("Student", Role.STUDENT, null);
        otherStudent = testData.createUser("OtherStudent", Role.STUDENT, null);
        reviewer = testData.createUser("Reviewer", Role.STAFF, department);
        colleague = testData.createUser("Colleague", Role.STAFF, department);
        otherDepartmentStaff = testData.createUser("OtherStaff", Role.STAFF, otherDepartment);
        admin = testData.createUser("Admin", Role.ADMIN, null);
    }

    @Test
    void requestIsSubmittedClaimedAndApproved() throws Exception {
        long id = submitRequest();
        getAs(reviewer, "/api/staff/requests?status=SUBMITTED")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", contains((int) id)));

        staffAction(reviewer, id, "claim", null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UNDER_REVIEW"))
                .andExpect(jsonPath("$.reviewerId").value(reviewer.getId()));
        staffAction(reviewer, id, "approve", "{\"comment\":\"Ready for collection\"}")
                .andExpect(status().isOk());

        getAs(student, "/api/requests/" + id)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"))
                .andExpect(jsonPath("$.history[*].newStatus",
                        contains("SUBMITTED", "UNDER_REVIEW", "APPROVED")))
                .andExpect(jsonPath("$.history[0].oldStatus").isEmpty())
                .andExpect(jsonPath("$.history[0].changedBy").value("Test Student"))
                .andExpect(jsonPath("$.history[2].oldStatus").value("UNDER_REVIEW"))
                .andExpect(jsonPath("$.history[2].changedBy").value("Test Reviewer"))
                .andExpect(jsonPath("$.history[2].comment").value("Ready for collection"));
    }

    @Test
    void requestIsRevisedResubmittedAndReviewedAgain() throws Exception {
        long id = submitRequest();
        staffAction(reviewer, id, "claim", null).andExpect(status().isOk());
        staffAction(reviewer, id, "request-revision", COMMENT)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("NEEDS_REVISION"));

        postAs(student, "/api/requests/" + id + "/resubmit", REVISION)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESUBMITTED"))
                .andExpect(jsonPath("$.subject").value("Corrected"))
                .andExpect(jsonPath("$.description").value("Corrected description"));

        staffAction(colleague, id, "claim", null).andExpect(status().isConflict());
        staffAction(colleague, id, "resume", null).andExpect(status().isForbidden());
        staffAction(reviewer, id, "resume", null).andExpect(status().isOk());
        staffAction(reviewer, id, "reject", COMMENT)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.history[*].newStatus", contains("SUBMITTED", "UNDER_REVIEW",
                        "NEEDS_REVISION", "RESUBMITTED", "UNDER_REVIEW", "REJECTED")))
                .andExpect(jsonPath("$.history[2].comment").value("Please attach the missing details"));
    }

    @Test
    void studentCannotAccessAnotherStudentsRequest() throws Exception {
        long id = submitRequest();

        getAs(otherStudent, "/api/requests").andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
        getAs(otherStudent, "/api/requests/" + id).andExpect(status().isNotFound());
        postAs(otherStudent, "/api/requests/" + id + "/resubmit", REVISION).andExpect(status().isNotFound());
        getAs(student, "/api/requests").andExpect(jsonPath("$[*].id", contains((int) id)));
    }

    @Test
    void staffCannotAccessAnotherDepartmentsRequest() throws Exception {
        long id = submitRequest();

        getAs(otherDepartmentStaff, "/api/staff/requests")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
        getAs(otherDepartmentStaff, "/api/staff/requests/" + id).andExpect(status().isNotFound());
        staffAction(otherDepartmentStaff, id, "claim", null).andExpect(status().isNotFound());
        assertState(id, RequestStatus.SUBMITTED, 1);
    }

    @Test
    void staffWithoutDepartmentIsForbidden() throws Exception {
        User unassigned = testData.createUser("Unassigned", Role.STAFF, null);

        getAs(unassigned, "/api/staff/requests").andExpect(status().isForbidden());
    }

    @Test
    void onlyAssignedReviewerCanDecide() throws Exception {
        long id = submitRequest();
        staffAction(reviewer, id, "approve", "{}").andExpect(status().isForbidden());

        staffAction(reviewer, id, "claim", null).andExpect(status().isOk());
        staffAction(colleague, id, "claim", null).andExpect(status().isConflict());
        staffAction(colleague, id, "approve", "{}").andExpect(status().isForbidden());
        staffAction(colleague, id, "reject", COMMENT).andExpect(status().isForbidden());
        staffAction(colleague, id, "request-revision", COMMENT).andExpect(status().isForbidden());
        assertState(id, RequestStatus.UNDER_REVIEW, 2);
    }

    @Test
    void invalidTransitionsAreRejected() throws Exception {
        long id = submitRequest();
        postAs(student, "/api/requests/" + id + "/resubmit", REVISION).andExpect(status().isConflict());

        staffAction(reviewer, id, "claim", null).andExpect(status().isOk());
        staffAction(reviewer, id, "resume", null).andExpect(status().isConflict());

        staffAction(reviewer, id, "request-revision", COMMENT).andExpect(status().isOk());
        staffAction(reviewer, id, "approve", "{}").andExpect(status().isConflict());

        postAs(student, "/api/requests/" + id + "/resubmit", REVISION).andExpect(status().isOk());
        staffAction(reviewer, id, "approve", "{}").andExpect(status().isConflict());
        assertState(id, RequestStatus.RESUBMITTED, 4);
    }

    @Test
    void finalizedRequestsCannotBeChanged() throws Exception {
        long approved = submitRequest();
        staffAction(reviewer, approved, "claim", null).andExpect(status().isOk());
        staffAction(reviewer, approved, "approve", "{}").andExpect(status().isOk());
        assertFinalized(approved, RequestStatus.APPROVED);

        long rejected = submitRequest();
        staffAction(reviewer, rejected, "claim", null).andExpect(status().isOk());
        staffAction(reviewer, rejected, "reject", COMMENT).andExpect(status().isOk());
        assertFinalized(rejected, RequestStatus.REJECTED);
    }

    @Test
    void rejectionAndRevisionRequireMeaningfulComment() throws Exception {
        long id = submitRequest();
        staffAction(reviewer, id, "claim", null).andExpect(status().isOk());

        for (String action : List.of("reject", "request-revision")) {
            for (String body : List.of("{}", "{\"comment\":\"            \"}", "{\"comment\":\"  no       \"}")) {
                staffAction(reviewer, id, action, body)
                        .andExpect(status().isBadRequest())
                        .andExpect(jsonPath("$.errors.comment").exists());
            }
        }
        assertState(id, RequestStatus.UNDER_REVIEW, 2);
    }

    @Test
    void submissionIsValidated() throws Exception {
        postAs(student, "/api/requests", "{\"subject\":\" \",\"description\":\"\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.serviceId").exists())
                .andExpect(jsonPath("$.errors.subject").exists())
                .andExpect(jsonPath("$.errors.description").exists());
        postAs(student, "/api/requests", submissionFor(inactiveService)).andExpect(status().isNotFound());
        getAs(reviewer, "/api/staff/requests?status=UNKNOWN").andExpect(status().isBadRequest());
    }

    @Test
    void deactivatedServiceKeepsExistingRequests() throws Exception {
        long id = submitRequest();
        postAs(admin, "/api/admin/services/" + service.getId() + "/deactivate", null).andExpect(status().isOk());

        postAs(student, "/api/requests", submissionFor(service)).andExpect(status().isNotFound());
        staffAction(reviewer, id, "claim", null).andExpect(status().isOk());
        staffAction(reviewer, id, "request-revision", COMMENT).andExpect(status().isOk());
        postAs(student, "/api/requests/" + id + "/resubmit", REVISION).andExpect(status().isOk());
        staffAction(reviewer, id, "resume", null).andExpect(status().isOk());
        staffAction(reviewer, id, "approve", "{}").andExpect(status().isOk());

        getAs(student, "/api/requests/" + id)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"))
                .andExpect(jsonPath("$.service.name").value("Certificate"))
                .andExpect(jsonPath("$.history", hasSize(6)));
    }

    @Test
    void endpointsAreRestrictedByRole() throws Exception {
        long id = submitRequest();

        for (User account : List.of(reviewer, admin)) {
            postAs(account, "/api/requests", submissionFor(service)).andExpect(status().isForbidden());
            getAs(account, "/api/requests/" + id).andExpect(status().isForbidden());
        }
        for (User account : List.of(student, admin)) {
            getAs(account, "/api/staff/requests").andExpect(status().isForbidden());
            staffAction(account, id, "claim", null).andExpect(status().isForbidden());
        }
        mockMvc.perform(get("/api/requests")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/staff/requests")).andExpect(status().isUnauthorized());
    }

    private void assertFinalized(long id, RequestStatus finalStatus) throws Exception {
        staffAction(reviewer, id, "claim", null).andExpect(status().isConflict());
        staffAction(reviewer, id, "resume", null).andExpect(status().isConflict());
        staffAction(reviewer, id, "approve", "{}").andExpect(status().isConflict());
        staffAction(reviewer, id, "reject", COMMENT).andExpect(status().isConflict());
        staffAction(reviewer, id, "request-revision", COMMENT).andExpect(status().isConflict());
        postAs(student, "/api/requests/" + id + "/resubmit", REVISION).andExpect(status().isConflict());
        assertState(id, finalStatus, 3);
    }

    private void assertState(long id, RequestStatus expectedStatus, int expectedHistorySize) {
        assertEquals(expectedStatus, requestRepository.findById(id).orElseThrow().getStatus());
        assertEquals(expectedHistorySize, requestHistoryRepository.findByRequest_IdOrderByCreatedAtAsc(id).size());
    }

    private long submitRequest() throws Exception {
        String body = postAs(student, "/api/requests", submissionFor(service))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.<Integer>read(body, "$.id").longValue();
    }

    private String submissionFor(AdministrativeService service) {
        return "{\"serviceId\":%d,\"subject\":\"Certificate\",\"description\":\"For a visa application\"}"
                .formatted(service.getId());
    }

    private ResultActions staffAction(User account, long id, String action, String body) throws Exception {
        return postAs(account, "/api/staff/requests/" + id + "/" + action, body);
    }

    private ResultActions getAs(User account, String url) throws Exception {
        return mockMvc.perform(get(url).with(user(new CustomUserDetails(account))));
    }

    private ResultActions postAs(User account, String url, String body) throws Exception {
        return mockMvc.perform(post(url)
                .with(user(new CustomUserDetails(account)))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body == null ? "" : body));
    }
}
