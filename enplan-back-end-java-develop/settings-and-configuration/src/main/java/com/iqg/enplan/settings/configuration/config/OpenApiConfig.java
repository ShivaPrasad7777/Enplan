package com.iqg.enplan.settings.configuration.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.List;

/**
 * OpenAPI configuration for Swagger documentation.
 * Provides API documentation for the Settings and Configuration service.
 */
@Configuration
public class OpenApiConfig {

    @Value("${server.port:8099}")
    private String serverPort;

    @Value("${spring.application.name:settings-and-configuration}")
    private String applicationName;

    @Value("${app.openapi.servers.qa.url:}")
    private String qaServerUrl;

    @Value("${app.openapi.servers.qa.description:QA/Test Server}")
    private String qaServerDescription;

    @Value("${app.openapi.servers.prod.url:}")
    private String prodServerUrl;

    @Value("${app.openapi.servers.prod.description:Production Server}")
    private String prodServerDescription;

    @Bean
    public OpenAPI customOpenAPI() {
        List<Server> servers = new ArrayList<>();
        
        // Always add local development server
        servers.add(new Server()
                .url("http://localhost:" + serverPort)
                .description("Local Development Server"));
        
        // Add QA server if configured
        if (qaServerUrl != null && !qaServerUrl.trim().isEmpty()) {
            servers.add(new Server()
                    .url(qaServerUrl)
                    .description(qaServerDescription));
        }
        
        // Add Production server if configured
        if (prodServerUrl != null && !prodServerUrl.trim().isEmpty()) {
            servers.add(new Server()
                    .url(prodServerUrl)
                    .description(prodServerDescription));
        }
        
        return new OpenAPI()
                .info(new Info()
                        .title("Settings and Configuration Service API")
                        .version("1.0.0")
                        .description("API documentation for Settings and Configuration service including SSO, 2FA, System Notifications, and login methods management")
                        .contact(new Contact()
                                .name("IQG EnPlan Team")
                                .email("support@iqg-enplan.com"))
                        .license(new License()
                                .name("Proprietary")
                                .url("https://iqg-enplan.com/license")))
                .servers(servers);
    }
}
