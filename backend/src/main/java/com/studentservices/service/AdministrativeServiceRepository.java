package com.studentservices.service;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdministrativeServiceRepository
        extends JpaRepository<AdministrativeService, Long> {

    List<AdministrativeService> findByActiveTrue();
}