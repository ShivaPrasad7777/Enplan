package com.iqg.enplan.entitysetup.config;

import io.swagger.v3.oas.models.OpenAPI;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = OpenApiConfig.class)
@TestPropertySource(properties = "server.port=9099")
class OpenApiConfigTest {

    @Autowired
    private OpenApiConfig config;

    @Test
    void openApi_shouldUseConfiguredPort() {
        OpenAPI api = config.entitySetupOpenAPI();
        assertNotNull(api.getServers());
        assertFalse(api.getServers().isEmpty());
        assertTrue(api.getServers().get(0).getUrl().endsWith(":9099"));
    }
}

