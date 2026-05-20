package com.iqg.enplan.commons.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class SwaggerConfig {

    @Value("${app.server.host}")
    private String serverHost;

    @Value("${server.port}")
    private String serverPort;

    @Bean
    public OpenAPI customOpenAPI() {
        // Create servers dynamically based on configuration
        Server currentEnvironmentServer = new Server()
                .url("http://" + serverHost + ":" + serverPort)
                .description("Current Environment");

        Server localServer = new Server()
                .url("http://localhost:" + serverPort)
                .description("Local Development");

        return new OpenAPI()
                .info(new Info()
                        .title("EnPlan Commons Service API")
                        .version("1.0.0")
                        .description("API documentation for EnPlan Commons Service")
                        .contact(new Contact()
                                .name("EnPlan Development Team")
                                .email("dev@enplan.com"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")))
                .servers(List.of(currentEnvironmentServer, localServer));
    }
}
