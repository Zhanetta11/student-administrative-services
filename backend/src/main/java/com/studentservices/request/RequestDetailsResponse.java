package com.studentservices.request;

import com.studentservices.service.AdministrativeServiceResponse;
import com.studentservices.user.User;

import java.time.OffsetDateTime;
import java.util.List;

public record RequestDetailsResponse(
        Long id,
        String subject,
        String description,
        RequestStatus status,
        AdministrativeServiceResponse service,
        String studentName,
        String studentEmail,
        Long reviewerId,
        String reviewerName,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt,
        List<RequestHistoryResponse> history
) {
    public static RequestDetailsResponse from(Request request, List<RequestHistory> history) {
        User reviewer = request.getReviewer();
        return new RequestDetailsResponse(
                request.getId(),
                request.getSubject(),
                request.getDescription(),
                request.getStatus(),
                AdministrativeServiceResponse.from(request.getService()),
                request.getStudent().getFullName(),
                request.getStudent().getEmail(),
                reviewer == null ? null : reviewer.getId(),
                reviewer == null ? null : reviewer.getFullName(),
                request.getCreatedAt(),
                request.getUpdatedAt(),
                history.stream().map(RequestHistoryResponse::from).toList()
        );
    }
}