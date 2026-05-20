package com.iqg.enplan.entitysetup.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Configuration class for Swagger UI / OpenAPI documentation
 */
@Configuration
public class OpenApiConfig {

    @Value("${server.port:8083}")
    private String serverPort;

    @Bean
    public OpenAPI entitySetupOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Entity Setup API")
                        .description("API documentation for the Entity Setup microservice")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("EnPlan Development Team")
                                .email("development@enplan.com"))
                        .license(new License().name("Proprietary").url("https://enplan.com")))
                .servers(List.of(
                        new Server().url("http://localhost:" + serverPort).description("Local Development Server")
                ));
    }
}
