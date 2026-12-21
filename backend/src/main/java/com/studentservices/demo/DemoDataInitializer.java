package com.studentservices.demo;

import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
import com.studentservices.request.RequestRepository;
import com.studentservices.service.AdministrativeService;
import com.studentservices.service.AdministrativeServiceRepository;
import com.studentservices.user.Role;
import com.studentservices.user.User;
import com.studentservices.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@Profile("demo")
public class DemoDataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataInitializer.class);
    private static final String ADMIN_EMAIL = "admin@demo.local";
    private static final String STUDENT_AFFAIRS_EMAIL = "student-affairs@demo.local";
    private static final String LEGACY_ACADEMIC_OFFICE = "Academic Affairs Office";
    private static final String ACADEMIC_OFFICE = "Academic Office";
    private static final String STUDENT_AFFAIRS_OFFICE = "Student Affairs Office";
    private static final String REGISTRARS_OFFICE = "Registrar's Office";
    private static final String ACADEMIC_STAFF_EMAIL = "academic@demo.local";
    private static final List<CatalogEntry> MOVED_TO_STUDENT_AFFAIRS = List.of(
            new CatalogEntry("Enrollment Certificate", "Official confirmation of current student status."),
            new CatalogEntry("Academic Transcript Request", "Official record of completed courses and grades."),
            new CatalogEntry("Academic Leave Application", "Request for a temporary break from studies.")
    );
    private static final List<CatalogEntry> REGISTRAR_CATALOG = List.of(
            new CatalogEntry("Course Registration Request",
                    "Request for registration in courses for the semester."),
            new CatalogEntry("Course Adaptation Request",
                    "Request to adapt previously completed courses to the current curriculum."),
            new CatalogEntry("Add/Drop Course Request",
                    "Request to add or drop a course after registration.")
    );
    private static final List<CatalogEntry> STUDENT_AFFAIRS_CATALOG = List.of(
            new CatalogEntry("Social Fund Certificate",
                    "Certificate of study for submission to the Social Fund."),
            new CatalogEntry("Military Registration Certificate (Form 26)",
                    "Certificate in Form 26 for the military registration office."),
            new CatalogEntry("English-Medium Instruction Certificate",
                    "Confirmation that the study program is taught in English."),
            new CatalogEntry("Temporary Graduation Certificate",
                    "Temporary certificate confirming completion of studies."),
            new CatalogEntry("Visa Support Certificate",
                    "Certificate of study for a visa application."),
            new CatalogEntry("Academic Certificate",
                    "Official academic certificate listing completed courses. It is different from a transcript."),
            new CatalogEntry("Temporary Release of School Leaving Certificate",
                    "Temporary release of the original school leaving certificate kept by the university."),
            new CatalogEntry("Return from Academic Leave",
                    "Application to resume studies after academic leave."),
            new CatalogEntry("Withdrawal Application",
                    "Application to withdraw from the university."),
            new CatalogEntry("Reinstatement Application",
                    "Application to resume studies after withdrawal."),
            new CatalogEntry("Change of Faculty",
                    "Application to transfer to another faculty within the university."),
            new CatalogEntry("Transfer from Another University",
                    "Application to continue studies after studying at another university."),
            new CatalogEntry("Summer School Application",
                    "Application to take courses in the summer school."),
            new CatalogEntry("Student Exchange Application",
                    "Application to study at a partner university through an exchange program.")
    );

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final AdministrativeServiceRepository administrativeServiceRepository;
    private final RequestRepository requestRepository;
    private final PasswordEncoder passwordEncoder;
    private final String studentPassword;
    private final String staffPassword;
    private final String adminPassword;

    public DemoDataInitializer(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            AdministrativeServiceRepository administrativeServiceRepository,
            RequestRepository requestRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.demo.student-password}") String studentPassword,
            @Value("${app.demo.staff-password}") String staffPassword,
            @Value("${app.demo.admin-password}") String adminPassword
    ) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.administrativeServiceRepository = administrativeServiceRepository;
        this.requestRepository = requestRepository;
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
        if (noneExists(STUDENT_AFFAIRS_CATALOG)) {
            expandServiceCatalog();
        }
        if (noneExists(REGISTRAR_CATALOG)) {
            reassignRegistrarResponsibilities();
        }
    }

    private boolean noneExists(List<CatalogEntry> catalog) {
        return catalog.stream().noneMatch(entry -> administrativeServiceRepository.existsByName(entry.name()));
    }

    private void createInitialData() {
        Department studentAffairs = findOrCreateDepartment(STUDENT_AFFAIRS_OFFICE);
        Department registrar = findOrCreateDepartment(REGISTRARS_OFFICE);

        createUser("student1@demo.local", "Demo", "Student One", Role.STUDENT, null, studentPassword);
        createUser("student2@demo.local", "Demo", "Student Two", Role.STUDENT, null, studentPassword);
        createUser(STUDENT_AFFAIRS_EMAIL, "Demo", "Student Affairs Officer", Role.STAFF, studentAffairs, staffPassword);
        createUser("student-affairs2@demo.local", "Demo", "Student Affairs Officer Two", Role.STAFF,
                studentAffairs, staffPassword);
        createUser("registrar@demo.local", "Demo", "Registrar", Role.STAFF, registrar, staffPassword);
        createUser("registrar2@demo.local", "Demo", "Registrar Two", Role.STAFF, registrar, staffPassword);
        createUser(ADMIN_EMAIL, "Demo", "Administrator", Role.ADMIN, null, adminPassword);

        MOVED_TO_STUDENT_AFFAIRS.forEach(entry -> createService(entry.name(), entry.description(), studentAffairs));
        STUDENT_AFFAIRS_CATALOG.forEach(entry -> createService(entry.name(), entry.description(), studentAffairs));
        REGISTRAR_CATALOG.forEach(entry -> createService(entry.name(), entry.description(), registrar));
    }

    private void alignWithUniversityStructure() {
        renameLegacyAcademicOffice();
        Department studentAffairs = findOrCreateDepartment(STUDENT_AFFAIRS_OFFICE);

        createUser(STUDENT_AFFAIRS_EMAIL, "Demo", "Student Affairs Officer", Role.STAFF, studentAffairs, staffPassword);
        createUser("student-affairs2@demo.local", "Demo", "Student Affairs Officer Two", Role.STAFF,
                studentAffairs, staffPassword);
    }

    private void expandServiceCatalog() {
        Department studentAffairs = findOrCreateDepartment(STUDENT_AFFAIRS_OFFICE);

        moveService("Enrollment Certificate", "Registrar's Office", studentAffairs);
        moveService("Academic Leave Application", ACADEMIC_OFFICE, studentAffairs);

        STUDENT_AFFAIRS_CATALOG.forEach(entry -> createService(entry.name(), entry.description(), studentAffairs));
    }

    private void reassignRegistrarResponsibilities() {
        Department studentAffairs = findOrCreateDepartment(STUDENT_AFFAIRS_OFFICE);
        Department registrar = findOrCreateDepartment(REGISTRARS_OFFICE);

        MOVED_TO_STUDENT_AFFAIRS.forEach(entry -> relocateService(entry, studentAffairs));
        administrativeServiceRepository.findByDepartment_IdAndNameIgnoreCase(
                        registrar.getId(), "General Administrative Inquiry")
                .forEach(service -> service.setActive(false));
        departmentRepository.findFirstByNameIgnoreCase(ACADEMIC_OFFICE).ifPresent(academicOffice ->
                administrativeServiceRepository.findByDepartment_Id(academicOffice.getId())
                        .forEach(service -> service.setActive(false)));
        userRepository.findByEmail(ACADEMIC_STAFF_EMAIL).ifPresent(user -> user.setActive(false));

        REGISTRAR_CATALOG.forEach(entry -> createService(entry.name(), entry.description(), registrar));
    }

    private void relocateService(CatalogEntry entry, Department target) {
        for (AdministrativeService service : administrativeServiceRepository.findAllByOrderByNameAsc()) {
            if (!service.getName().equalsIgnoreCase(entry.name())
                    || service.getDepartment().getId().equals(target.getId())) {
                continue;
            }
            boolean targetHasService = !administrativeServiceRepository
                    .findByDepartment_IdAndNameIgnoreCase(target.getId(), entry.name()).isEmpty();
            if (!targetHasService && !requestRepository.existsByService_Id(service.getId())) {
                service.setDepartment(target);
                continue;
            }
            log.warn("Service '{}' is disabled in {} and provided by {}",
                    entry.name(), service.getDepartment().getName(), target.getName());
            service.setActive(false);
            if (!targetHasService) {
                AdministrativeService replacement = new AdministrativeService();
                replacement.setName(entry.name());
                replacement.setDescription(entry.description());
                replacement.setDepartment(target);
                administrativeServiceRepository.save(replacement);
            }
        }
    }

    private void moveService(String serviceName, String fromDepartmentName, Department target) {
        departmentRepository.findFirstByNameIgnoreCase(fromDepartmentName)
                .flatMap(source -> administrativeServiceRepository
                        .findByDepartment_IdAndNameIgnoreCase(source.getId(), serviceName)
                        .stream()
                        .findFirst())
                .ifPresent(service -> {
                    if (requestRepository.existsByService_Id(service.getId())) {
                        log.warn("Service '{}' has requests and stays in {}", serviceName, fromDepartmentName);
                        return;
                    }
                    service.setDepartment(target);
                });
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

    private record CatalogEntry(String name, String description) {
    }
}
