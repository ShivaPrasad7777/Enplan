package com.iqg.enplan.home.controller;

import com.iqg.enplan.home.service.HomeService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class HomeControllerTest {

    @Mock
    private HomeService homeService;

    @Test
    void welcome_returnsExpectedLiteral() {
        HomeController controller = new HomeController(homeService);
        assertEquals("🏠 Welcome to EnPlan Home Service!", controller.welcome());
    }

    @Test
    void health_returnsExpectedLiteral() {
        HomeController controller = new HomeController(homeService);
        assertEquals("✅ Home service is healthy!", controller.health());
    }

    @Test
    void status_containsServiceStatusTimestampAndMessage_fromService() {
        when(homeService.sayHello()).thenReturn("hello-from-service");

        HomeController controller = new HomeController(homeService);
        Map<String, Object> status = controller.status();

        assertEquals("home-service", status.get("service"));
        assertEquals("UP", status.get("status"));
        assertNotNull(status.get("timestamp"));
        assertTrue(status.get("timestamp") instanceof LocalDateTime);
        assertEquals("hello-from-service", status.get("message"));
    }

    @Test
    void dashboard_containsExpectedKeysAndGreeting_fromService() {
        when(homeService.sayHello()).thenReturn("greet-123");

        HomeController controller = new HomeController(homeService);
        Map<String, Object> dashboard = controller.dashboard();

        assertEquals("home-service", dashboard.get("service"));
        assertEquals("1.0.0", dashboard.get("version"));
        assertEquals("Home service for EnPlan application", dashboard.get("description"));
        assertEquals("greet-123", dashboard.get("greeting"));
        assertNotNull(dashboard.get("timestamp"));
        assertTrue(dashboard.get("timestamp") instanceof LocalDateTime);
    }

    @Test
    void status_propagatesRuntimeException_fromService() {
        when(homeService.sayHello()).thenThrow(new RuntimeException("boom-service"));

        HomeController controller = new HomeController(homeService);

        RuntimeException ex = assertThrows(RuntimeException.class, controller::status);
        assertEquals("boom-service", ex.getMessage());
    }

    @Test
    void dashboard_propagatesRuntimeException_fromService() {
        when(homeService.sayHello()).thenThrow(new IllegalStateException("bad-state"));

        HomeController controller = new HomeController(homeService);

        IllegalStateException ex = assertThrows(IllegalStateException.class, controller::dashboard);
        assertEquals("bad-state", ex.getMessage());
    }

    @Test
    void controllerConstructedWithNullService_stillReturnsWelcomeAndHealth_butStatusAndDashboardNPE() {
        HomeController controller = new HomeController(null);

        // welcome and health do not depend on HomeService
        assertEquals("🏠 Welcome to EnPlan Home Service!", controller.welcome());
        assertEquals("✅ Home service is healthy!", controller.health());

        // status and dashboard call homeService.sayHello() -> should throw NPE
        assertThrows(NullPointerException.class, controller::status);
        assertThrows(NullPointerException.class, controller::dashboard);
    }
}
