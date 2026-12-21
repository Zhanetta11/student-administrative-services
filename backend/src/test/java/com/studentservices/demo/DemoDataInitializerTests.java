package com.studentservices.demo;

import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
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
    private PasswordEncoder passwordEncoder;

    @Test
    void repeatedRunsDoNotDuplicateOrChangeData() {
        initializer("first-password").run(null);
        long users = userRepository.count();

        initializer("second-password").run(null);

        assertEquals(users, userRepository.count());
        assertEquals(6, administrativeServiceRepository.count());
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
        assertEquals(6, administrativeServiceRepository.count());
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
        User admin = new User();
        admin.setEmail("admin@demo.local");
        admin.setFirstName("Demo");
        admin.setLastName("Administrator");
        admin.setRole(Role.ADMIN);
        admin.setPasswordHash(passwordEncoder.encode("password"));
        userRepository.save(admin);

        initializer("password").run(null);

        assertEquals("Academic Office", departmentRepository.findById(academic.getId()).orElseThrow().getName());
        assertEquals("Registrar's Office", departmentRepository.findById(registrar.getId()).orElseThrow().getName());
        assertEquals(3, departmentRepository.count());
        assertEquals(0, administrativeServiceRepository.count());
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

    private Department department(String name) {
        Department department = new Department();
        department.setName(name);
        return departmentRepository.save(department);
    }

    private DemoDataInitializer initializer(String password) {
        return new DemoDataInitializer(
                userRepository, departmentRepository, administrativeServiceRepository,
                passwordEncoder, password, password, password);
    }
}