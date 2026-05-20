package com.iqg.enplan.eurekaServer.service;

import com.iqg.enplan.eurekaserver.service.EurekaService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

 class EurekaServiceTest {
    private final EurekaService helloService = new EurekaService();

    @Test
    void testSayHello() {
        String result = helloService.sayHello();
        assertEquals("Hello from Eureka Server!", result);
    }
}
