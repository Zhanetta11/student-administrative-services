package com.studentservices.request;

import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
import com.studentservices.security.CustomUserDetails;
import com.studentservices.service.AdministrativeService;
import com.studentservices.service.AdministrativeServiceRepository;
import com.studentservices.user.Role;
import com.studentservices.user.User;
import com.studentservices.user.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(RequestTestData.class)
class RequestConcurrencyIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private RequestTestData testData;

    @Autowired
    private RequestService requestService;

    @Autowired
    private RequestRepository requestRepository;

    @Autowired
    private RequestHistoryRepository requestHistoryRepository;

    @Autowired
    private AdministrativeServiceRepository administrativeServiceRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private PlatformTransactionManager transactionManager;

    private Department department;
    private AdministrativeService service;
    private User student;
    private User firstReviewer;
    private User secondReviewer;
    private Long requestId;

    @BeforeEach
    void createRequest() {
        department = testData.createDepartment("Concurrency Department");
        service = testData.createService("Concurrency Service", department, true);
        student = testData.createUser("ConcurrencyStudent", Role.STUDENT, null);
        firstReviewer = testData.createUser("FirstReviewer", Role.STAFF, department);
        secondReviewer = testData.createUser("SecondReviewer", Role.STAFF, department);
        requestId = requestService.submit(student.getId(),
                new RequestSubmission(service.getId(), "Subject", "Description")).id();
    }

    // The test commits its transactions, so the created rows are deleted explicitly.
    @AfterEach
    void deleteRequest() {
        requestHistoryRepository.deleteAll(
                requestHistoryRepository.findByRequest_IdOrderByCreatedAtAsc(requestId));
        requestRepository.deleteById(requestId);
        administrativeServiceRepository.delete(service);
        userRepository.deleteAll(List.of(student, firstReviewer, secondReviewer));
        departmentRepository.delete(department);
    }

    @Test
    void claimBasedOnStaleDataReturnsConflictAndIsRolledBack() {
        TransactionTemplate outdatedTransaction = new TransactionTemplate(transactionManager);
        TransactionTemplate parallelTransaction = new TransactionTemplate(transactionManager);
        parallelTransaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);

        outdatedTransaction.executeWithoutResult(transaction -> {
            requestRepository.findById(requestId).orElseThrow();
            parallelTransaction.executeWithoutResult(
                    parallel -> requestService.claim(firstReviewer.getId(), requestId));

            claimThroughApi(secondReviewer);
            transaction.setRollbackOnly();
        });

        RequestDetailsResponse result = requestService.getDepartmentRequest(firstReviewer.getId(), requestId);
        assertEquals(firstReviewer.getId(), result.reviewerId());
        assertEquals(List.of(RequestStatus.SUBMITTED, RequestStatus.UNDER_REVIEW),
                result.history().stream().map(RequestHistoryResponse::newStatus).toList());
    }

    private void claimThroughApi(User reviewer) {
        try {
            mockMvc.perform(post("/api/staff/requests/{id}/claim", requestId)
                            .with(user(new CustomUserDetails(reviewer)))
                            .with(csrf()))
                    .andExpect(status().isConflict());
        } catch (Exception exception) {
            throw new IllegalStateException(exception);
        }
    }
}
