package com.studentservices.auth;

import com.studentservices.department.Department;
import com.studentservices.user.Role;
import com.studentservices.user.User;

public record CurrentUserResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        Role role,
        Long departmentId,
        String departmentName
) {
    public static CurrentUserResponse from(User user) {
        Department department = user.getDepartment();
        return new CurrentUserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole(),
                department == null ? null : department.getId(),
                department == null ? null : department.getName()
        );
    }
}