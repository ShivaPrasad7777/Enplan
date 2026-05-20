package com.iqg.enplan.commons.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;

@SpringBootTest
@TestPropertySource(properties = {
        "app.server.host=testhost",
        "server.port=8080"
})
class SwaggerConfigTest {

    private SwaggerConfig swaggerConfig;

    @Value("${app.server.host}")
    private String serverHost;

    @Value("${server.port}")
    private String serverPort;

    @BeforeEach
    void setUp() {
        swaggerConfig = new SwaggerConfig();
    }

    @Test
    void testCustomOpenAPI() {
        OpenAPI openAPI = swaggerConfig.customOpenAPI();

        assertNotNull(openAPI);
        Info info = openAPI.getInfo();
        assertNotNull(info);
        assertEquals("EnPlan Commons Service API", info.getTitle());
        assertEquals("1.0.0", info.getVersion());
        assertEquals("API documentation for EnPlan Commons Service", info.getDescription());
        assertNotNull(info.getContact());
        assertEquals("EnPlan Development Team", info.getContact().getName());
        assertEquals("dev@enplan.com", info.getContact().getEmail());
        assertNotNull(info.getLicense());
        assertEquals("MIT License", info.getLicense().getName());
        assertEquals("https://opensource.org/licenses/MIT", info.getLicense().getUrl());

        List<Server> servers = openAPI.getServers();
        assertNotNull(servers);
        assertEquals(2, servers.size());

        Server currentEnvironmentServer = servers.get(0);
        assertEquals("http://" + serverHost + ":" + serverPort, currentEnvironmentServer.getUrl());
        assertEquals("Current Environment", currentEnvironmentServer.getDescription());

        Server localServer = servers.get(1);
        assertEquals("http://localhost:" + serverPort, localServer.getUrl());
        assertEquals("Local Development", localServer.getDescription());
    }
}