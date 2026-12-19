package com.studentservices.demo;

import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
import com.studentservices.user.Role;
import com.studentservices.user.User;
import com.studentservices.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("demo")
public class DemoDataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final String studentPassword;
    private final String staffPassword;
    private final String adminPassword;

    public DemoDataInitializer(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.demo.student-password}") String studentPassword,
            @Value("${app.demo.staff-password}") String staffPassword,
            @Value("${app.demo.admin-password}") String adminPassword
    ) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;
        this.studentPassword = studentPassword;
        this.staffPassword = staffPassword;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Department registrar = findOrCreateDepartment("Registrar's Office");
        Department academicAffairs = findOrCreateDepartment("Academic Affairs Office");

        createUser("student1@demo.local", "Demo", "Student One", Role.STUDENT, null, studentPassword);
        createUser("student2@demo.local", "Demo", "Student Two", Role.STUDENT, null, studentPassword);
        createUser("registrar@demo.local", "Demo", "Registrar", Role.STAFF, registrar, staffPassword);
        createUser("academic@demo.local", "Demo", "Academic Officer", Role.STAFF, academicAffairs, staffPassword);
        createUser("admin@demo.local", "Demo", "Administrator", Role.ADMIN, null, adminPassword);
    }

    private Department findOrCreateDepartment(String name) {
        return departmentRepository.findByName(name).orElseGet(() -> {
            Department department = new Department();
            department.setName(name);
            return departmentRepository.save(department);
        });
    }

    private void createUser(
            String email,
            String firstName,
            String lastName,
            Role role,
            Department department,
            String password
    ) {
        if (userRepository.existsByEmail(email)) {
            return;
        }
        if (password.isBlank()) {
            throw new IllegalStateException("The demo password for role " + role + " must not be blank");
        }

        User user = new User();
        user.setEmail(email);
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setRole(role);
        user.setDepartment(department);
        user.setPasswordHash(passwordEncoder.encode(password));
        userRepository.save(user);
    }
}