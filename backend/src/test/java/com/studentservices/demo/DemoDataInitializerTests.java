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

import java.util.List;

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
        departmentRepository.findByName("Student Affairs Office").orElseThrow().setName("Student Office");
        administrativeServiceRepository.findByActiveTrueOrderByNameAsc().getFirst().setName("Renamed Service");

        initializer("password").run(null);

        assertEquals(2, departmentRepository.count());
        assertEquals(20, administrativeServiceRepository.count());
        assertTrue(departmentRepository.findByName("Student Records Office").isPresent());
        assertTrue(departmentRepository.findByName("Student Office").isPresent());
    }

    @Test
    void freshRunCreatesOnlyStudentAffairsAndRegistrar() {
        initializer("password").run(null);

        assertEquals(2, departmentRepository.count());
        assertTrue(departmentRepository.findByName("Student Affairs Office").isPresent());
        assertTrue(departmentRepository.findByName("Registrar's Office").isPresent());
        assertFalse(userRepository.existsByEmail("academic@demo.local"));
        User officer = userRepository.findByEmail("student-affairs@demo.local").orElseThrow();
        assertEquals("Student Affairs Office", officer.getDepartment().getName());
        assertEquals(Role.STAFF, officer.getRole());
        assertTrue(userRepository.existsByEmail("student-affairs2@demo.local"));
    }

    @Test
    void freshRunPlacesServicesInTheirDepartments() {
        initializer("password").run(null);

        assertEquals("Student Affairs Office", departmentOf("Enrollment Certificate"));
        assertEquals("Student Affairs Office", departmentOf("Academic Transcript Request"));
        assertEquals("Student Affairs Office", departmentOf("Academic Leave Application"));
        assertEquals("Student Affairs Office", departmentOf("Temporary Release of School Leaving Certificate"));
        assertEquals(List.of("Add/Drop Course Request", "Course Adaptation Request", "Course Registration Request"),
                activeServiceNames("Registrar's Office"));
        assertEquals(20, administrativeServiceRepository.findByActiveTrueOrderByNameAsc().size());
    }

    @Test
    void existingDemoDataIsUpgradedInPlace() {
        Department registrar = department("Registrar's Office");
        Department academic = department("Academic Affairs Office");
        user("admin@demo.local", Role.ADMIN, null);
        AdministrativeService transcript = service("Academic Transcript Request", registrar);

        initializer("password").run(null);

        assertEquals("Academic Office", departmentRepository.findById(academic.getId()).orElseThrow().getName());
        assertEquals("Registrar's Office", departmentRepository.findById(registrar.getId()).orElseThrow().getName());
        assertEquals(3, departmentRepository.count());
        assertEquals("Student Affairs Office", transcript.getDepartment().getName());
        assertTrue(transcript.isActive());
        assertEquals(18, administrativeServiceRepository.count());
        assertTrue(userRepository.existsByEmail("student-affairs@demo.local"));
        assertFalse(userRepository.existsByEmail("student1@demo.local"));
    }

    @Test
    void serviceWithRequestsIsDisabledAndReplaced() {
        Department registrar = department("Registrar's Office");
        department("Academic Affairs Office");
        user("admin@demo.local", Role.ADMIN, null);
        AdministrativeService certificate = service("Enrollment Certificate", registrar);
        Request request = request(certificate);

        initializer("password").run(null);

        assertFalse(certificate.isActive());
        assertEquals("Registrar's Office", certificate.getDepartment().getName());
        assertEquals("Existing service", certificate.getDescription());
        assertEquals(certificate.getId(), requestRepository.findById(request.getId()).orElseThrow().getService().getId());
        assertTrue(activeServiceNames("Student Affairs Office").contains("Enrollment Certificate"));
        assertFalse(activeServiceNames("Registrar's Office").contains("Enrollment Certificate"));
    }

    @Test
    void academicOfficeIsHiddenWithoutLosingData() {
        Department registrar = department("Registrar's Office");
        Department academic = department("Academic Affairs Office");
        user("admin@demo.local", Role.ADMIN, null);
        User academicStaff = user("academic@demo.local", Role.STAFF, academic);
        AdministrativeService inquiry = service("General Administrative Inquiry", registrar);
        AdministrativeService schedule = service("Schedule Correction", academic);
        AdministrativeService credits = service("Course Credit Transfer", academic);
        Request request = request(schedule);

        initializer("password").run(null);

        assertFalse(schedule.isActive());
        assertFalse(credits.isActive());
        assertFalse(inquiry.isActive());
        assertFalse(academicStaff.isActive());
        assertEquals("Academic Office", schedule.getDepartment().getName());
        assertTrue(requestRepository.findById(request.getId()).isPresent());
        assertTrue(activeServiceNames("Academic Office").isEmpty());
        assertEquals(List.of("Add/Drop Course Request", "Course Adaptation Request", "Course Registration Request"),
                activeServiceNames("Registrar's Office"));
    }

    @Test
    void disabledAndRenamedServicesAreNotRestored() {
        initializer("password").run(null);
        findService("Withdrawal Application").setActive(false);
        findService("Course Adaptation Request").setActive(false);
        findService("Social Fund Certificate").setName("Social Fund Reference");
        findService("Course Registration Request").setName("Course Enrollment Request");

        initializer("password").run(null);

        assertFalse(findService("Withdrawal Application").isActive());
        assertFalse(findService("Course Adaptation Request").isActive());
        assertFalse(administrativeServiceRepository.existsByName("Social Fund Certificate"));
        assertFalse(administrativeServiceRepository.existsByName("Course Registration Request"));
        assertEquals(20, administrativeServiceRepository.count());
    }

    private List<String> activeServiceNames(String departmentName) {
        return administrativeServiceRepository.findByActiveTrueOrderByNameAsc().stream()
                .filter(service -> service.getDepartment().getName().equals(departmentName))
                .map(AdministrativeService::getName)
                .toList();
    }

    private String departmentOf(String serviceName) {
        return findService(serviceName).getDepartment().getName();
    }

    private AdministrativeService findService(String name) {
        return administrativeServiceRepository.findAllByOrderByNameAsc().stream()
                .filter(service -> service.getName().equals(name))
                .findFirst()
                .orElseThrow();
    }

    private AdministrativeService service(String name, Department department) {
        AdministrativeService service = new AdministrativeService();
        service.setName(name);
        service.setDescription("Existing service");
        service.setDepartment(department);
        return administrativeServiceRepository.save(service);
    }

    private Request request(AdministrativeService service) {
        Request request = new Request();
        request.setStudent(user("student-" + service.getId() + "@demo.local", Role.STUDENT, null));
        request.setService(service);
        request.setSubject("Existing request");
        request.setDescription("Existing request description");
        request.setStatus(RequestStatus.SUBMITTED);
        return requestRepository.save(request);
    }

    private User user(String email, Role role, Department department) {
        User user = new User();
        user.setEmail(email);
        user.setFirstName("Demo");
        user.setLastName("User");
        user.setRole(role);
        user.setDepartment(department);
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
