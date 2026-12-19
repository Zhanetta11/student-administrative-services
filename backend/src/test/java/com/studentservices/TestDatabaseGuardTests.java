package com.studentservices;

import org.junit.jupiter.api.Test;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.mock.env.MockEnvironment;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class TestDatabaseGuardTests {

    private static final String TEST_URL = "jdbc:postgresql://localhost:5432/student_services_test_db";
    private static final String MAIN_URL = "jdbc:postgresql://localhost:5432/student_services_db";

    @Test
    void isolatedDatabaseIsAccepted() {
        assertDoesNotThrow(() -> runGuard(environment(TEST_URL)));
    }

    @Test
    void mainDatabaseIsRejected() {
        assertThrows(IllegalStateException.class, () -> runGuard(environment(MAIN_URL)));
        assertThrows(IllegalStateException.class,
                () -> runGuard(environment(TEST_URL).withProperty("spring.flyway.url", MAIN_URL)));
    }

    @Test
    void demoProfileIsRejected() {
        MockEnvironment environment = environment(TEST_URL);
        environment.setActiveProfiles("demo");

        assertThrows(IllegalStateException.class, () -> runGuard(environment));
    }

    private MockEnvironment environment(String url) {
        return new MockEnvironment().withProperty("spring.datasource.url", url);
    }

    private void runGuard(MockEnvironment environment) {
        GenericApplicationContext context = new GenericApplicationContext();
        context.setEnvironment(environment);
        new TestDatabaseGuard().initialize(context);
    }
}
