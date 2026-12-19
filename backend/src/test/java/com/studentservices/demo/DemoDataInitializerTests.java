package com.studentservices.demo;

import com.studentservices.department.DepartmentRepository;
import com.studentservices.service.AdministrativeServiceRepository;
import com.studentservices.user.User;
import com.studentservices.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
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

        assertEquals(2, departmentRepository.count());
        assertEquals(6, administrativeServiceRepository.count());
    }

    private DemoDataInitializer initializer(String password) {
        return new DemoDataInitializer(
                userRepository, departmentRepository, administrativeServiceRepository,
                passwordEncoder, password, password, password);
    }
}