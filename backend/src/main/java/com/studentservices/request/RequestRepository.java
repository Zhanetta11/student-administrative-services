package com.studentservices.request;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RequestRepository
        extends JpaRepository<Request, Long> {

    List<Request> findByStudent_IdOrderByCreatedAtDesc(
            Long studentId
    );

    List<Request> findByReviewer_IdOrderByCreatedAtDesc(
            Long reviewerId
    );

    List<Request> findByStatusOrderByCreatedAtDesc(
            RequestStatus status
    );

    List<Request> findByService_Department_IdOrderByCreatedAtDesc(
            Long departmentId
    );

    long countByStatus(RequestStatus status);
}