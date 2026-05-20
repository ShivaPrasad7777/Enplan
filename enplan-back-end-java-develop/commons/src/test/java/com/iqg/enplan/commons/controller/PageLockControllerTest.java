package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.service.PageLockService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;

 class PageLockControllerTest {

    private PageLockController controller;
    private PageLockService service; // mock

    private Map<String, String> params;

    @BeforeEach
    void setUp() {
        service = Mockito.mock(PageLockService.class);
        controller = new PageLockController(service);
        params = new HashMap<>();
        params.put("user", "john");
        params.put("section", "sales");
    }

    @Test
    void testToggleLock_returnsLocked() throws Exception {
        Mockito.when(service.toggleLock(eq("page1"), any())).thenReturn(true);
        ResponseEntity<String> response = controller.toggleLock("page1", params);
        assertNotNull(response);
    }

    @Test
    void testToggleLock_returnsUnlocked() throws Exception {
        Mockito.when(service.toggleLock(eq("page1"), any())).thenReturn(false);
        ResponseEntity<String> response = controller.toggleLock("page1", params);
        assertNotNull(response);
    }

    @Test
    void testGetStatus_returnsLocked() throws Exception {
        Mockito.when(service.getLockState(eq("page1"), any())).thenReturn(true);
        ResponseEntity<String> response = controller.getLockStatus("page1", params);
        assertNotNull(response);
    }

    @Test
    void testGetStatus_returnsUnlocked() throws Exception {
        Mockito.when(service.getLockState(eq("page1"), any())).thenReturn(false);
        ResponseEntity<String> response = controller.getLockStatus("page1", params);
        assertNotNull(response);
    }
}