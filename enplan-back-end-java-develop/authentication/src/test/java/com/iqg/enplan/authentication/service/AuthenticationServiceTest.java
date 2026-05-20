package com.iqg.enplan.authentication.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

 class AuthenticationServiceTest {
    private final AuthenticationService helloService = new AuthenticationService();

    @Test
    void testSayHello() {
        String result = helloService.sayHello();
        assertEquals("Hello from Authentication!", result);
    }
}
