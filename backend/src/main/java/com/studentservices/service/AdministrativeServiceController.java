package com.studentservices.service;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class AdministrativeServiceController {

    private final AdministrativeServiceService administrativeServiceService;

    public AdministrativeServiceController(AdministrativeServiceService administrativeServiceService) {
        this.administrativeServiceService = administrativeServiceService;
    }

    @GetMapping
    public List<AdministrativeServiceResponse> getServices() {
        return administrativeServiceService.getActiveServices();
    }

    @GetMapping("/{id}")
    public AdministrativeServiceResponse getService(@PathVariable Long id) {
        return administrativeServiceService.getActiveService(id);
    }
}