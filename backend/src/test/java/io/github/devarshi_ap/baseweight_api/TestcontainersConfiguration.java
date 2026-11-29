package io.github.devarshi_ap.baseweight_api;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

// proxyBeanMethods=false tells Spring that bean methods don't call each other (so Spring doesn't need to wrap the class)
@TestConfiguration(proxyBeanMethods=false)
public class TestcontainersConfiguration {
    
    @Bean // registers a Spring bean
    @ServiceConnection // connects this container to my datasource
    PostgreSQLContainer postgresContainer() {
        return new PostgreSQLContainer(DockerImageName.parse("postgres:17"));
    }
}
