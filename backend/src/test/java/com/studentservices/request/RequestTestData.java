package com.studentservices.request;

import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
import com.studentservices.service.AdministrativeService;
import com.studentservices.service.AdministrativeServiceRepository;
import com.studentservices.user.Role;
import com.studentservices.user.User;
import com.studentservices.user.UserRepository;
import org.springframework.boot.test.context.TestComponent;

@TestComponent
class RequestTestData {

    private final DepartmentRepository departmentRepository;
    private final AdministrativeServiceRepository administrativeServiceRepository;
    private final UserRepository userRepository;

    RequestTestData(
            DepartmentRepository departmentRepository,
            AdministrativeServiceRepository administrativeServiceRepository,
            UserRepository userRepository
    ) {
        this.departmentRepository = departmentRepository;
        this.administrativeServiceRepository = administrativeServiceRepository;
        this.userRepository = userRepository;
    }

    Department createDepartment(String name) {
        Department department = new Department();
        department.setName(name);
        return departmentRepository.save(department);
    }

    AdministrativeService createService(String name, Department department, boolean active) {
        AdministrativeService service = new AdministrativeService();
        service.setName(name);
        service.setDepartment(department);
        service.setActive(active);
        return administrativeServiceRepository.save(service);
    }

    User createUser(String name, Role role, Department department) {
        User user = new User();
        user.setFirstName("Test");
        user.setLastName(name);
        user.setEmail(name.toLowerCase() + "@test.local");
        user.setPasswordHash("not-used");
        user.setRole(role);
        user.setDepartment(department);
        return userRepository.save(user);
    }
}
