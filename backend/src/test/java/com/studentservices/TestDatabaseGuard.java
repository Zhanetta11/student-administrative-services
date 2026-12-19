package com.studentservices;

import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;

public class TestDatabaseGuard implements ApplicationContextInitializer<ConfigurableApplicationContext> {

    private static final String TEST_DATABASE_URL = "jdbc:postgresql://[^/?]+/student_services_test_db";

    // Runs before the DataSource and Flyway are created, so a wrong database is never contacted.
    @Override
    public void initialize(ConfigurableApplicationContext context) {
        Environment environment = context.getEnvironment();
        if (environment.acceptsProfiles(Profiles.of("demo"))) {
            throw new IllegalStateException("Tests must not run with the demo profile");
        }

        String dataSourceUrl = environment.getRequiredProperty("spring.datasource.url");

        requireTestDatabase(dataSourceUrl);
        requireTestDatabase(environment.getProperty("spring.flyway.url", dataSourceUrl));
    }

    private void requireTestDatabase(String url) {
        if (!url.matches(TEST_DATABASE_URL)) {
            throw new IllegalStateException("Tests may only use student_services_test_db");
        }
    }
}
