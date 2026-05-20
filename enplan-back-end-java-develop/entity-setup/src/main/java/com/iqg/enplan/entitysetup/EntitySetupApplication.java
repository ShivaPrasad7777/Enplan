package com.iqg.enplan.entitysetup;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * Main class for the Entity Setup microservice.
 * Provides entity management capabilities via GraphQL and gRPC APIs.
 * 
 * This application demonstrates using both gRPC server and client in the same Spring Boot application.
 */
@SpringBootApplication
@EnableDiscoveryClient
public class EntitySetupApplication {

    public static void main(String[] args) {
        SpringApplication.run(EntitySetupApplication.class, args);
    }
}
