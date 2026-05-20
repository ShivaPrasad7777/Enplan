package com.iqg.eplan.admin.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertNotNull;

class AdminServiceTest {
    private final  AdminService  adminService = new AdminService();
    @Test
    void testSayHello() {
        String result = adminService.sayHello();
       assertNotNull(result);
    }
}
