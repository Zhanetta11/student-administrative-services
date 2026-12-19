package com.studentservices.department;

public record DepartmentDetailsResponse(Long id, String name, String description) {

    public static DepartmentDetailsResponse from(Department department) {
        return new DepartmentDetailsResponse(
                department.getId(), department.getName(), department.getDescription());
    }
}