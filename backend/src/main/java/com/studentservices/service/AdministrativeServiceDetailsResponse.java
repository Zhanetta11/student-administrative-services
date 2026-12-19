package com.studentservices.service;

import com.studentservices.department.DepartmentResponse;

public record AdministrativeServiceDetailsResponse(
        Long id,
        String name,
        String description,
        DepartmentResponse department,
        boolean active
) {

    public static AdministrativeServiceDetailsResponse from(AdministrativeService service) {
        return new AdministrativeServiceDetailsResponse(
                service.getId(),
                service.getName(),
                service.getDescription(),
                DepartmentResponse.from(service.getDepartment()),
                service.isActive()
        );
    }
}