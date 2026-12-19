package com.studentservices.service;

import com.studentservices.common.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class AdministrativeServiceService {

    private final AdministrativeServiceRepository administrativeServiceRepository;

    public AdministrativeServiceService(AdministrativeServiceRepository administrativeServiceRepository) {
        this.administrativeServiceRepository = administrativeServiceRepository;
    }

    public List<AdministrativeServiceResponse> getActiveServices() {
        return administrativeServiceRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(AdministrativeServiceResponse::from)
                .toList();
    }

    public AdministrativeServiceResponse getActiveService(Long id) {
        return administrativeServiceRepository.findByIdAndActiveTrue(id)
                .map(AdministrativeServiceResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Administrative service not found"));
    }
}