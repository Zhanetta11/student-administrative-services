package com.studentservices.request;

import java.time.OffsetDateTime;

public record RequestHistoryResponse(
        RequestStatus oldStatus,
        RequestStatus newStatus,
        String comment,
        String changedBy,
        OffsetDateTime createdAt
) {
    public static RequestHistoryResponse from(RequestHistory history) {
        return new RequestHistoryResponse(
                history.getOldStatus(),
                history.getNewStatus(),
                history.getComment(),
                history.getChangedBy().getFullName(),
                history.getCreatedAt()
        );
    }
}