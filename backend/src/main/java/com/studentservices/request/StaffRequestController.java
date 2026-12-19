package com.studentservices.request;

import com.studentservices.security.CustomUserDetails;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/staff/requests")
public class StaffRequestController {

    private final RequestService requestService;

    public StaffRequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    @GetMapping
    public List<RequestSummaryResponse> getRequests(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(required = false) RequestStatus status
    ) {
        return requestService.getDepartmentRequests(user.getId(), status);
    }

    @GetMapping("/{id}")
    public RequestDetailsResponse getRequest(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id
    ) {
        return requestService.getDepartmentRequest(user.getId(), id);
    }

    @PostMapping("/{id}/claim")
    public RequestDetailsResponse claim(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id
    ) {
        return requestService.claim(user.getId(), id);
    }

    @PostMapping("/{id}/resume")
    public RequestDetailsResponse resumeReview(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id
    ) {
        return requestService.resumeReview(user.getId(), id);
    }

    @PostMapping("/{id}/approve")
    public RequestDetailsResponse approve(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id,
            @Valid @RequestBody ApprovalComment approval
    ) {
        return requestService.approve(user.getId(), id, approval.comment());
    }

    @PostMapping("/{id}/reject")
    public RequestDetailsResponse reject(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id,
            @Valid @RequestBody RequiredComment rejection
    ) {
        return requestService.reject(user.getId(), id, rejection.comment());
    }

    @PostMapping("/{id}/request-revision")
    public RequestDetailsResponse requestRevision(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id,
            @Valid @RequestBody RequiredComment revisionRequest
    ) {
        return requestService.requestRevision(user.getId(), id, revisionRequest.comment());
    }
}