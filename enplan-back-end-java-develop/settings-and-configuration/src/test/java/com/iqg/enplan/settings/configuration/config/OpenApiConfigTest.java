package com.iqg.enplan.settings.configuration.config;

import io.swagger.v3.oas.models.OpenAPI;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class OpenApiConfigTest {

    @Test
    @DisplayName("Test OpenApiConfig bean creation")
    void testOpenApiConfigBeanCreation() {
        OpenApiConfig config = new OpenApiConfig();
        ReflectionTestUtils.setField(config, "serverPort", "8099");
        ReflectionTestUtils.setField(config, "applicationName", "settings-and-configuration");
        ReflectionTestUtils.setField(config, "qaServerUrl", "http://172.16.20.116:8099");
        ReflectionTestUtils.setField(config, "qaServerDescription", "QA/Test Server");
        ReflectionTestUtils.setField(config, "prodServerUrl", "http://172.16.20.118:8099");
        ReflectionTestUtils.setField(config, "prodServerDescription", "Production Server");
        
        OpenAPI openAPI = config.customOpenAPI();
        assertNotNull(openAPI);
        assertNotNull(openAPI.getInfo());
        assertNotNull(openAPI.getServers());
        assertTrue(openAPI.getServers().size() >= 1); // At least local server
    }

    @Test
    @DisplayName("Test OpenApiConfig - With empty server URLs")
    void testOpenApiConfig_WithEmptyServerUrls() {
        OpenApiConfig config = new OpenApiConfig();
        ReflectionTestUtils.setField(config, "serverPort", "8099");
        ReflectionTestUtils.setField(config, "applicationName", "settings-and-configuration");
        ReflectionTestUtils.setField(config, "qaServerUrl", "");
        ReflectionTestUtils.setField(config, "qaServerDescription", "QA/Test Server");
        ReflectionTestUtils.setField(config, "prodServerUrl", "");
        ReflectionTestUtils.setField(config, "prodServerDescription", "Production Server");
        
        OpenAPI openAPI = config.customOpenAPI();
        assertNotNull(openAPI);
        assertNotNull(openAPI.getServers());
        assertEquals(1, openAPI.getServers().size()); // Only local server
    }
}

