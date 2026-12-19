package com.studentservices.request;

import com.studentservices.user.User;

import java.time.OffsetDateTime;

public record RequestSummaryResponse(
        Long id,
        String subject,
        RequestStatus status,
        String serviceName,
        String studentName,
        Long reviewerId,
        String reviewerName,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static RequestSummaryResponse from(Request request) {
        User reviewer = request.getReviewer();
        return new RequestSummaryResponse(
                request.getId(),
                request.getSubject(),
                request.getStatus(),
                request.getService().getName(),
                request.getStudent().getFullName(),
                reviewer == null ? null : reviewer.getId(),
                reviewer == null ? null : reviewer.getFullName(),
                request.getCreatedAt(),
                request.getUpdatedAt()
        );
    }
}