package com.studentservices.request;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RequestRepository
        extends JpaRepository<Request, Long> {

    Optional<Request> findByIdAndStudent_Id(Long id, Long studentId);

    Optional<Request> findByIdAndService_Department_Id(Long id, Long departmentId);

    @EntityGraph(attributePaths = {"student", "service", "reviewer"})
    List<Request> findByStudent_IdOrderByCreatedAtDesc(
            Long studentId
    );

    List<Request> findByReviewer_IdOrderByCreatedAtDesc(
            Long reviewerId
    );

    List<Request> findByStatusOrderByCreatedAtDesc(
            RequestStatus status
    );

    @EntityGraph(attributePaths = {"student", "service", "reviewer"})
    List<Request> findByService_Department_IdOrderByCreatedAtDesc(
            Long departmentId
    );

    @EntityGraph(attributePaths = {"student", "service", "reviewer"})
    List<Request> findByService_Department_IdAndStatusOrderByCreatedAtDesc(
            Long departmentId,
            RequestStatus status
    );

    long countByStatus(RequestStatus status);

    boolean existsByService_Id(Long serviceId);
}