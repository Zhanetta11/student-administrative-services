package com.studentservices.demo;

import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
import com.studentservices.request.Request;
import com.studentservices.request.RequestRepository;
import com.studentservices.request.RequestStatus;
import com.studentservices.service.AdministrativeService;
import com.studentservices.service.AdministrativeServiceRepository;
import com.studentservices.user.Role;
import com.studentservices.user.User;
import com.studentservices.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@Transactional
class DemoDataInitializerTests {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private AdministrativeServiceRepository administrativeServiceRepository;

    @Autowired
    private RequestRepository requestRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void repeatedRunsDoNotDuplicateOrChangeData() {
        initializer("first-password").run(null);
        long users = userRepository.count();

        initializer("second-password").run(null);

        assertEquals(users, userRepository.count());
        assertEquals(20, administrativeServiceRepository.count());
        User student = userRepository.findByEmail("student1@demo.local").orElseThrow();
        assertTrue(passwordEncoder.matches("first-password", student.getPasswordHash()));
    }

    @Test
    void renamedRecordsAreNotCreatedAgain() {
        initializer("password").run(null);
        departmentRepository.findByName("Registrar's Office").orElseThrow().setName("Student Records Office");
        administrativeServiceRepository.findByActiveTrueOrderByNameAsc().getFirst().setName("Renamed Service");

        initializer("password").run(null);

        assertEquals(3, departmentRepository.count());
        assertEquals(20, administrativeServiceRepository.count());
    }

    @Test
    void freshRunCreatesUniversityDepartmentsAndStaff() {
        initializer("password").run(null);

        assertTrue(departmentRepository.findByName("Student Affairs Office").isPresent());
        assertTrue(departmentRepository.findByName("Registrar's Office").isPresent());
        assertTrue(departmentRepository.findByName("Academic Office").isPresent());
        assertFalse(departmentRepository.findByName("Academic Affairs Office").isPresent());
        User officer = userRepository.findByEmail("student-affairs@demo.local").orElseThrow();
        assertEquals("Student Affairs Office", officer.getDepartment().getName());
        assertEquals(Role.STAFF, officer.getRole());
        assertTrue(userRepository.existsByEmail("student-affairs2@demo.local"));
    }

    @Test
    void existingDemoDataIsUpgradedInPlace() {
        Department registrar = department("Registrar's Office");
        Department academic = department("Academic Affairs Office");
        user("admin@demo.local", Role.ADMIN);

        initializer("password").run(null);

        assertEquals("Academic Office", departmentRepository.findById(academic.getId()).orElseThrow().getName());
        assertEquals("Registrar's Office", departmentRepository.findById(registrar.getId()).orElseThrow().getName());
        assertEquals(3, departmentRepository.count());
        assertEquals(14, administrativeServiceRepository.count());
        assertTrue(userRepository.existsByEmail("student-affairs@demo.local"));
        assertFalse(userRepository.existsByEmail("student1@demo.local"));
    }

    @Test
    void administratorChangesSurviveRepeatedRuns() {
        initializer("password").run(null);
        departmentRepository.findByName("Student Affairs Office").orElseThrow().setName("Student Office");
        departmentRepository.findByName("Academic Office").orElseThrow().setName("Academic Affairs Office");

        initializer("password").run(null);

        assertEquals(3, departmentRepository.count());
        assertTrue(departmentRepository.findByName("Student Office").isPresent());
        assertTrue(departmentRepository.findByName("Academic Affairs Office").isPresent());
    }

    @Test
    void freshRunPlacesServicesInTheirDepartments() {
        initializer("password").run(null);

        assertEquals("Student Affairs Office", departmentOf("Enrollment Certificate"));
        assertEquals("Student Affairs Office", departmentOf("Academic Leave Application"));
        assertEquals("Student Affairs Office", departmentOf("Temporary Release of School Leaving Certificate"));
        assertEquals("Registrar's Office", departmentOf("Academic Transcript Request"));
        assertEquals("Academic Office", departmentOf("Schedule Correction"));
        assertEquals(20, administrativeServiceRepository.findByActiveTrueOrderByNameAsc().size());
    }

    @Test
    void serviceWithRequestsStaysInItsDepartment() {
        Department registrar = department("Registrar's Office");
        department("Academic Affairs Office");
        user("admin@demo.local", Role.ADMIN);
        AdministrativeService certificate = new AdministrativeService();
        certificate.setName("Enrollment Certificate");
        certificate.setDescription("Existing service");
        certificate.setDepartment(registrar);
        administrativeServiceRepository.save(certificate);
        Request request = new Request();
        request.setStudent(user("student1@demo.local", Role.STUDENT));
        request.setService(certificate);
        request.setSubject("Existing request");
        request.setDescription("Existing request description");
        request.setStatus(RequestStatus.SUBMITTED);
        requestRepository.save(request);

        initializer("password").run(null);

        assertEquals("Registrar's Office", departmentOf("Enrollment Certificate"));
        assertEquals("Existing service", service("Enrollment Certificate").getDescription());
    }

    @Test
    void disabledAndRenamedServicesAreNotRestored() {
        initializer("password").run(null);
        service("Withdrawal Application").setActive(false);
        service("Social Fund Certificate").setName("Social Fund Reference");

        initializer("password").run(null);

        assertFalse(service("Withdrawal Application").isActive());
        assertFalse(administrativeServiceRepository.existsByName("Social Fund Certificate"));
        assertEquals(20, administrativeServiceRepository.count());
    }

    private String departmentOf(String serviceName) {
        return service(serviceName).getDepartment().getName();
    }

    private AdministrativeService service(String name) {
        return administrativeServiceRepository.findAllByOrderByNameAsc().stream()
                .filter(service -> service.getName().equals(name))
                .findFirst()
                .orElseThrow();
    }

    private User user(String email, Role role) {
        User user = new User();
        user.setEmail(email);
        user.setFirstName("Demo");
        user.setLastName("User");
        user.setRole(role);
        user.setPasswordHash(passwordEncoder.encode("password"));
        return userRepository.save(user);
    }

    private Department department(String name) {
        Department department = new Department();
        department.setName(name);
        return departmentRepository.save(department);
    }

    private DemoDataInitializer initializer(String password) {
        return new DemoDataInitializer(
                userRepository, departmentRepository, administrativeServiceRepository,
                requestRepository, passwordEncoder, password, password, password);
    }
}