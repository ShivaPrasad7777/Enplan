package com.iqg.enplan.usermanagement.config;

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

    @Value("${server.port:8881}")
    private String serverPort;

    @Bean
    public OpenAPI customOpenAPI() {
        // Create servers dynamically based on configuration
        Server localServer = new Server()
                .url("http://localhost:" + serverPort)
                .description("Local Development");

        return new OpenAPI()
                .info(new Info()
                        .title("User Management Service API")
                        .version("1.0.0")
                        .description("API documentation for User Management Service including User Hierarchy APIs")
                        .contact(new Contact()
                                .name("EnPlan Development Team")
                                .email("dev@enplan.com"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")))
                .servers(List.of(localServer));
    }
}

