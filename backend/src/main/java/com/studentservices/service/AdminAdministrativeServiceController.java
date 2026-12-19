package com.studentservices.service;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/services")
public class AdminAdministrativeServiceController {

    private final AdministrativeServiceService administrativeServiceService;

    public AdminAdministrativeServiceController(AdministrativeServiceService administrativeServiceService) {
        this.administrativeServiceService = administrativeServiceService;
    }

    @GetMapping
    public List<AdministrativeServiceDetailsResponse> getServices() {
        return administrativeServiceService.getAllServices();
    }

    @GetMapping("/{id}")
    public AdministrativeServiceDetailsResponse getService(@PathVariable Long id) {
        return administrativeServiceService.getService(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdministrativeServiceDetailsResponse create(@Valid @RequestBody AdministrativeServiceForm form) {
        return administrativeServiceService.create(form);
    }

    @PutMapping("/{id}")
    public AdministrativeServiceDetailsResponse update(
            @PathVariable Long id,
            @Valid @RequestBody AdministrativeServiceForm form
    ) {
        return administrativeServiceService.update(id, form);
    }

    @PostMapping("/{id}/activate")
    public AdministrativeServiceDetailsResponse activate(@PathVariable Long id) {
        return administrativeServiceService.setActive(id, true);
    }

    @PostMapping("/{id}/deactivate")
    public AdministrativeServiceDetailsResponse deactivate(@PathVariable Long id) {
        return administrativeServiceService.setActive(id, false);
    }
}