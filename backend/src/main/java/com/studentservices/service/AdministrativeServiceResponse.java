package com.studentservices.service;

import com.studentservices.department.DepartmentResponse;

public record AdministrativeServiceResponse(
        Long id,
        String name,
        String description,
        DepartmentResponse department
) {
    public static AdministrativeServiceResponse from(AdministrativeService service) {
        return new AdministrativeServiceResponse(
                service.getId(),
                service.getName(),
                service.getDescription(),
                DepartmentResponse.from(service.getDepartment())
        );
    }
}