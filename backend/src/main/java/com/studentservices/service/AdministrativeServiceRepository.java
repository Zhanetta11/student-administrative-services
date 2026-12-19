package com.studentservices.service;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdministrativeServiceRepository
        extends JpaRepository<AdministrativeService, Long> {

    @EntityGraph(attributePaths = "department")
    List<AdministrativeService> findByActiveTrueOrderByNameAsc();

    @EntityGraph(attributePaths = "department")
    Optional<AdministrativeService> findByIdAndActiveTrue(Long id);

    boolean existsByName(String name);
}