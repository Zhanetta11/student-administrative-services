package com.studentservices.demo;

import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
import com.studentservices.service.AdministrativeService;
import com.studentservices.service.AdministrativeServiceRepository;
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

    private static final String ADMIN_EMAIL = "admin@demo.local";
    private static final String STUDENT_AFFAIRS_EMAIL = "student-affairs@demo.local";
    private static final String LEGACY_ACADEMIC_OFFICE = "Academic Affairs Office";
    private static final String ACADEMIC_OFFICE = "Academic Office";

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final AdministrativeServiceRepository administrativeServiceRepository;
    private final PasswordEncoder passwordEncoder;
    private final String studentPassword;
    private final String staffPassword;
    private final String adminPassword;

    public DemoDataInitializer(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            AdministrativeServiceRepository administrativeServiceRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.demo.student-password}") String studentPassword,
            @Value("${app.demo.staff-password}") String staffPassword,
            @Value("${app.demo.admin-password}") String adminPassword
    ) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.administrativeServiceRepository = administrativeServiceRepository;
        this.passwordEncoder = passwordEncoder;
        this.studentPassword = studentPassword;
        this.staffPassword = staffPassword;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!userRepository.existsByEmail(ADMIN_EMAIL)) {
            createInitialData();
        }
        if (!userRepository.existsByEmail(STUDENT_AFFAIRS_EMAIL)) {
            alignWithUniversityStructure();
        }
    }

    private void createInitialData() {
        Department registrar = findOrCreateDepartment("Registrar's Office");
        Department academicAffairs = findOrCreateDepartment(LEGACY_ACADEMIC_OFFICE);

        createUser("student1@demo.local", "Demo", "Student One", Role.STUDENT, null, studentPassword);
        createUser("student2@demo.local", "Demo", "Student Two", Role.STUDENT, null, studentPassword);
        createUser("registrar@demo.local", "Demo", "Registrar", Role.STAFF, registrar, staffPassword);
        createUser("registrar2@demo.local", "Demo", "Registrar Two", Role.STAFF, registrar, staffPassword);
        createUser("academic@demo.local", "Demo", "Academic Officer", Role.STAFF, academicAffairs, staffPassword);
        createUser(ADMIN_EMAIL, "Demo", "Administrator", Role.ADMIN, null, adminPassword);

        createService("Enrollment Certificate", "Official confirmation of current student status.", registrar);
        createService("Academic Transcript Request", "Official record of completed courses and grades.", registrar);
        createService("General Administrative Inquiry", "Questions not covered by other services.", registrar);
        createService("Academic Leave Application", "Request for a temporary break from studies.", academicAffairs);
        createService("Course Credit Transfer", "Recognition of credits earned in another program.", academicAffairs);
        createService("Schedule Correction", "Correction of errors in an individual class schedule.", academicAffairs);
    }

    private void alignWithUniversityStructure() {
        renameLegacyAcademicOffice();
        Department studentAffairs = findOrCreateDepartment("Student Affairs Office");

        createUser(STUDENT_AFFAIRS_EMAIL, "Demo", "Student Affairs Officer", Role.STAFF, studentAffairs, staffPassword);
        createUser("student-affairs2@demo.local", "Demo", "Student Affairs Officer Two", Role.STAFF,
                studentAffairs, staffPassword);
    }

    private void renameLegacyAcademicOffice() {
        if (departmentRepository.findFirstByNameIgnoreCase(ACADEMIC_OFFICE).isPresent()) {
            return;
        }
        departmentRepository.findByName(LEGACY_ACADEMIC_OFFICE)
                .ifPresent(department -> department.setName(ACADEMIC_OFFICE));
    }

    private Department findOrCreateDepartment(String name) {
        return departmentRepository.findFirstByNameIgnoreCase(name).orElseGet(() -> {
            Department department = new Department();
            department.setName(name);
            return departmentRepository.save(department);
        });
    }

    private void createService(String name, String description, Department department) {
        if (administrativeServiceRepository.existsByName(name)) {
            return;
        }

        AdministrativeService service = new AdministrativeService();
        service.setName(name);
        service.setDescription(description);
        service.setDepartment(department);
        administrativeServiceRepository.save(service);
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