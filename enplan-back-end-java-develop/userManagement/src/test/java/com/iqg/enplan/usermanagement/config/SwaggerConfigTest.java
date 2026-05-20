package com.iqg.enplan.usermanagement.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SwaggerConfigTest {

    private void setServerPort(SwaggerConfig cfg, String value) throws Exception {
        Field f = SwaggerConfig.class.getDeclaredField("serverPort");
        f.setAccessible(true);
        f.set(cfg, value);
    }

    @Test
    void customOpenAPI_defaultPortValues_areSetCorrectly() throws Exception {
        SwaggerConfig cfg = new SwaggerConfig();
        setServerPort(cfg, "8881");

        OpenAPI api = cfg.customOpenAPI();
        assertNotNull(api, "OpenAPI should not be null");

        Info info = api.getInfo();
        assertNotNull(info, "Info should not be null");
        assertEquals("User Management Service API", info.getTitle());
        assertEquals("1.0.0", info.getVersion());
        assertTrue(info.getDescription().contains("User Management Service"));

        Contact contact = info.getContact();
        assertNotNull(contact);
        assertEquals("EnPlan Development Team", contact.getName());
        assertEquals("dev@enplan.com", contact.getEmail());

        License license = info.getLicense();
        assertNotNull(license);
        assertEquals("MIT License", license.getName());
        assertEquals("https://opensource.org/licenses/MIT", license.getUrl());

        List<Server> servers = api.getServers();
        assertNotNull(servers);
        assertEquals(1, servers.size());

        Server s = servers.get(0);
        assertEquals("http://localhost:8881", s.getUrl());
        assertEquals("Local Development", s.getDescription());
    }

    @Test
    void customOpenAPI_customPort_isReflectedInServerUrl() throws Exception {
        SwaggerConfig cfg = new SwaggerConfig();
        setServerPort(cfg, "12345");

        OpenAPI api = cfg.customOpenAPI();
        assertEquals("http://localhost:12345", api.getServers().get(0).getUrl());
    }

    @Test
    void customOpenAPI_emptyPort_resultsInTrailingColon() throws Exception {
        SwaggerConfig cfg = new SwaggerConfig();
        setServerPort(cfg, "");

        OpenAPI api = cfg.customOpenAPI();
        assertEquals("http://localhost:", api.getServers().get(0).getUrl());
    }

    @Test
    void customOpenAPI_nullPort_resultsInLiteralNullInUrl() throws Exception {
        SwaggerConfig cfg = new SwaggerConfig();
        setServerPort(cfg, null);

        OpenAPI api = cfg.customOpenAPI();
        assertEquals("http://localhost:null", api.getServers().get(0).getUrl());
    }

    @Test
    void serversList_isUnmodifiable() throws Exception {
        SwaggerConfig cfg = new SwaggerConfig();
        setServerPort(cfg, "8881");

        OpenAPI api = cfg.customOpenAPI();
        List<Server> servers = api.getServers();

        assertThrows(UnsupportedOperationException.class, () -> servers.add(new Server().url("x")),
                "Servers list should be unmodifiable (List.of returns immutable list)");
    }
}
