package com.iqg.eplan.admin.controller;

import com.iqg.eplan.admin.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

class AdminControllerTest {

    private AuthService authService;
    private AdminController adminController;

    @BeforeEach
    void setUp() {
        authService = mock(AuthService.class);
        adminController = new AdminController(authService);
    }

    @Test
    void testHello() {
        String response = adminController.hello();
        assertEquals("Admin Service is Running!", response);
    }

    @Test
    void testGetUsers() {
        // Mock responses
        when(authService.authenticate()).thenReturn("mockToken");
        when(authService.fetchUsers("mockToken")).thenReturn("user1,user2");

        ResponseEntity<String> response = adminController.getUsers();

        assertEquals(200, response.getStatusCodeValue());
        assertEquals("user1,user2", response.getBody());

        // Verify interactions
        verify(authService).authenticate();
        verify(authService).fetchUsers("mockToken");
    }

    @Test
    void testStatus() {
        String resp = adminController.status();
        assertEquals("Status Ok Admin Service is up and running", resp);
    }

    @Test
    void testCheckingAdmin() {
        String resp = adminController.checking();
        assertEquals("Admin Service is Checking and Working!", resp);
    }

    @Test
    void testTestSchedulers() {
        String resp = adminController.testSchedulers();
        assertEquals("Testing testSchedulers for Admin Service is up and running Currently in Update Mode", resp);
    }

    @Test
    void testGetUsers_NullToken() {
        when(authService.authenticate()).thenReturn(null);
        when(authService.fetchUsers(null)).thenReturn("");

        ResponseEntity<String> response = adminController.getUsers();
        assertEquals(200, response.getStatusCodeValue());
        assertEquals("", response.getBody());

        verify(authService).authenticate();
        verify(authService).fetchUsers(null);
    }

    @Test
    void testGetUsers_FetchThrows() {
        when(authService.authenticate()).thenReturn("t");
        when(authService.fetchUsers("t")).thenThrow(new RuntimeException("fetch failed"));

        try {
            adminController.getUsers();
        } catch (RuntimeException ex) {
            assertEquals("fetch failed", ex.getMessage());
        }
        verify(authService).authenticate();
        verify(authService).fetchUsers("t");
    }
}
