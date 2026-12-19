package com.studentservices.request;

import com.studentservices.security.CustomUserDetails;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
public class StudentRequestController {

    private final RequestService requestService;

    public StudentRequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RequestDetailsResponse submit(
            @AuthenticationPrincipal CustomUserDetails user,
            @Valid @RequestBody RequestSubmission submission
    ) {
        return requestService.submit(user.getId(), submission);
    }

    @GetMapping
    public List<RequestSummaryResponse> getRequests(@AuthenticationPrincipal CustomUserDetails user) {
        return requestService.getStudentRequests(user.getId());
    }

    @GetMapping("/{id}")
    public RequestDetailsResponse getRequest(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id
    ) {
        return requestService.getStudentRequest(user.getId(), id);
    }

    @PostMapping("/{id}/resubmit")
    public RequestDetailsResponse resubmit(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id,
            @Valid @RequestBody RequestRevision revision
    ) {
        return requestService.resubmit(user.getId(), id, revision);
    }
}