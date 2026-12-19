package com.studentservices.request;

import com.studentservices.common.ConflictException;
import com.studentservices.common.ResourceNotFoundException;
import com.studentservices.department.Department;
import com.studentservices.service.AdministrativeService;
import com.studentservices.service.AdministrativeServiceRepository;
import com.studentservices.user.User;
import com.studentservices.user.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@Transactional
public class RequestService {

    private static final Map<RequestStatus, Set<RequestStatus>> ALLOWED_TRANSITIONS = Map.of(
            RequestStatus.SUBMITTED, Set.of(RequestStatus.UNDER_REVIEW),
            RequestStatus.UNDER_REVIEW, Set.of(
                    RequestStatus.APPROVED, RequestStatus.REJECTED, RequestStatus.NEEDS_REVISION),
            RequestStatus.NEEDS_REVISION, Set.of(RequestStatus.RESUBMITTED),
            RequestStatus.RESUBMITTED, Set.of(RequestStatus.UNDER_REVIEW)
    );

    private final RequestRepository requestRepository;
    private final RequestHistoryRepository requestHistoryRepository;
    private final AdministrativeServiceRepository administrativeServiceRepository;
    private final UserRepository userRepository;

    public RequestService(
            RequestRepository requestRepository,
            RequestHistoryRepository requestHistoryRepository,
            AdministrativeServiceRepository administrativeServiceRepository,
            UserRepository userRepository
    ) {
        this.requestRepository = requestRepository;
        this.requestHistoryRepository = requestHistoryRepository;
        this.administrativeServiceRepository = administrativeServiceRepository;
        this.userRepository = userRepository;
    }

    public RequestDetailsResponse submit(Long studentId, RequestSubmission submission) {
        User student = findUser(studentId);
        AdministrativeService service = administrativeServiceRepository
                .findByIdAndActiveTrue(submission.serviceId())
                .orElseThrow(() -> new ResourceNotFoundException("Administrative service not found"));

        Request request = new Request();
        request.setStudent(student);
        request.setService(service);
        request.setSubject(submission.subject().strip());
        request.setDescription(submission.description().strip());
        request.setStatus(RequestStatus.SUBMITTED);
        requestRepository.save(request);
        requestHistoryRepository.save(
                new RequestHistory(request, student, null, RequestStatus.SUBMITTED, null));

        return flushAndGetDetails(request);
    }

    @Transactional(readOnly = true)
    public List<RequestSummaryResponse> getStudentRequests(Long studentId) {
        return requestRepository.findByStudent_IdOrderByCreatedAtDesc(studentId).stream()
                .map(RequestSummaryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public RequestDetailsResponse getStudentRequest(Long studentId, Long requestId) {
        return getDetails(findOwnRequest(studentId, requestId));
    }

    public RequestDetailsResponse resubmit(Long studentId, Long requestId, RequestRevision revision) {
        Request request = findOwnRequest(studentId, requestId);

        changeStatus(request, RequestStatus.RESUBMITTED, request.getStudent(), null);
        request.setSubject(revision.subject().strip());
        request.setDescription(revision.description().strip());

        return flushAndGetDetails(request);
    }

    @Transactional(readOnly = true)
    public List<RequestSummaryResponse> getDepartmentRequests(Long staffId, RequestStatus status) {
        Long departmentId = getDepartmentId(findUser(staffId));
        List<Request> requests = status == null
                ? requestRepository.findByService_Department_IdOrderByCreatedAtDesc(departmentId)
                : requestRepository.findByService_Department_IdAndStatusOrderByCreatedAtDesc(departmentId, status);

        return requests.stream().map(RequestSummaryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public RequestDetailsResponse getDepartmentRequest(Long staffId, Long requestId) {
        return getDetails(findDepartmentRequest(findUser(staffId), requestId));
    }

    public RequestDetailsResponse claim(Long staffId, Long requestId) {
        User staff = findUser(staffId);
        Request request = findDepartmentRequest(staff, requestId);
        if (request.getReviewer() != null) {
            throw new ConflictException("The request is already assigned to a reviewer");
        }

        changeStatus(request, RequestStatus.UNDER_REVIEW, staff, null);
        request.setReviewer(staff);

        return flushAndGetDetails(request);
    }

    public RequestDetailsResponse resumeReview(Long staffId, Long requestId) {
        return changeStatusAsReviewer(staffId, requestId, RequestStatus.UNDER_REVIEW, null);
    }

    public RequestDetailsResponse approve(Long staffId, Long requestId, String comment) {
        return changeStatusAsReviewer(staffId, requestId, RequestStatus.APPROVED, comment);
    }

    public RequestDetailsResponse reject(Long staffId, Long requestId, String comment) {
        return changeStatusAsReviewer(staffId, requestId, RequestStatus.REJECTED, comment);
    }

    public RequestDetailsResponse requestRevision(Long staffId, Long requestId, String comment) {
        return changeStatusAsReviewer(staffId, requestId, RequestStatus.NEEDS_REVISION, comment);
    }

    private RequestDetailsResponse changeStatusAsReviewer(
            Long staffId,
            Long requestId,
            RequestStatus newStatus,
            String comment
    ) {
        User staff = findUser(staffId);
        Request request = findDepartmentRequest(staff, requestId);
        if (request.getReviewer() == null || !request.getReviewer().getId().equals(staffId)) {
            throw new AccessDeniedException("Only the assigned reviewer can process the request");
        }

        changeStatus(request, newStatus, staff, comment);
        return flushAndGetDetails(request);
    }

    private void changeStatus(Request request, RequestStatus newStatus, User changedBy, String comment) {
        RequestStatus oldStatus = request.getStatus();
        if (!ALLOWED_TRANSITIONS.getOrDefault(oldStatus, Set.of()).contains(newStatus)) {
            throw new ConflictException(
                    "Request status cannot be changed from " + oldStatus + " to " + newStatus);
        }

        request.setStatus(newStatus);
        requestHistoryRepository.save(
                new RequestHistory(request, changedBy, oldStatus, newStatus, comment));
    }

    private Request findOwnRequest(Long studentId, Long requestId) {
        return requestRepository.findByIdAndStudent_Id(requestId, studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
    }

    private Request findDepartmentRequest(User staff, Long requestId) {
        return requestRepository.findByIdAndService_Department_Id(requestId, getDepartmentId(staff))
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
    }

    private Long getDepartmentId(User staff) {
        Department department = staff.getDepartment();
        if (department == null) {
            throw new AccessDeniedException("The staff member is not assigned to a department");
        }
        return department.getId();
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private RequestDetailsResponse flushAndGetDetails(Request request) {
        requestRepository.flush();
        return getDetails(request);
    }

    private RequestDetailsResponse getDetails(Request request) {
        return RequestDetailsResponse.from(
                request, requestHistoryRepository.findByRequest_IdOrderByCreatedAtAsc(request.getId()));
    }
}