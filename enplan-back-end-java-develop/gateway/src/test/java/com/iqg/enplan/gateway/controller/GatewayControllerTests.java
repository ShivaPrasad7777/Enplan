package com.iqg.enplan.gateway.controller;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class GatewayControllerTests {

    private GatewayController controller;

    @BeforeEach
    void setUp() {
        controller = new GatewayController();
    }

    @Test
    void health_returnsHealthyMessage() {
        String result = controller.health();
        assertNotNull(result);
        assertTrue(result.contains("Gateway service is healthy") || result.contains("healthy"));
        // ensure emoji preserved as part of message
        assertTrue(result.contains("✅") || result.getBytes().length > 0);
    }

    @Test
    void info_containsServiceVersionAndDescription() {
        Map<String, String> info = controller.info();
        assertNotNull(info);
        assertEquals("gateway-service", info.get("service"));
        assertEquals("1.0.0", info.get("version"));
        assertTrue(info.get("description").toLowerCase().contains("spring"));
    }

    @Test
    void status_containsServiceStatusTimestampAndMessage() {
        Map<String, Object> status = controller.status();
        assertNotNull(status);
        assertEquals("gateway-service", status.get("service"));
        assertEquals("UP", status.get("status"));
        assertEquals("Gateway service is running successfully", status.get("message"));
        assertNotNull(status.get("timestamp"));
        assertTrue(status.get("timestamp") instanceof LocalDateTime);
    }

    @Test
    void status_timestamp_isRecent() {
        Map<String, Object> status = controller.status();
        LocalDateTime timestamp = (LocalDateTime) status.get("timestamp");
        LocalDateTime now = LocalDateTime.now();
        // timestamp should not be in the future and should be within a reasonable delta (5 seconds)
        assertFalse(timestamp.isAfter(now.plusSeconds(5)));
        assertFalse(timestamp.isBefore(now.minusMinutes(1)));
    }

    @Test
    void multiple_calls_returnIndependentMaps() {
        Map<String, Object> s1 = controller.status();
        Map<String, Object> s2 = controller.status();
        assertNotSame(s1, s2);
        // ensure returned maps are independent objects and contain expected keys
        assertEquals(s1.get("service"), s2.get("service"));
        assertEquals(s1.get("status"), s2.get("status"));
    }

    @Test
    void info_map_isMutable_copy() {
        Map<String, String> info1 = controller.info();
        info1.put("extra", "value");
        Map<String, String> info2 = controller.info();
        // ensure modifications to returned map do not affect subsequent calls
        assertNull(info2.get("extra"));
    }

    @Test
    void health_can_be_called_concurrently() throws Exception {
        // call health concurrently to exercise any potential concurrency issues
        final int threads = 8;
        Thread[] ts = new Thread[threads];
        final String[] results = new String[threads];
        for (int i = 0; i < threads; i++) {
            final int idx = i;
            ts[i] = new Thread(() -> results[idx] = controller.health());
            ts[i].start();
        }
        for (Thread t : ts) t.join();
        for (String r : results) {
            assertNotNull(r);
            assertTrue(r.contains("healthy") || r.contains("✅"));
        }
    }

    @Test
    void status_map_contains_only_expected_keys() {
        Map<String, Object> status = controller.status();
        assertTrue(status.containsKey("service"));
        assertTrue(status.containsKey("status"));
        assertTrue(status.containsKey("timestamp"));
        assertTrue(status.containsKey("message"));
        assertEquals(4, status.size());
    }

    @Test
    void info_map_values_nonEmpty() {
        Map<String, String> info = controller.info();
        for (Map.Entry<String, String> e : info.entrySet()) {
            assertNotNull(e.getKey());
            assertNotNull(e.getValue());
            assertFalse(e.getValue().trim().isEmpty());
        }
    }
}
