package com.iqg.enplan.home.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class HomeServiceTest {
     private final HomeService helloService = new HomeService();

     @Test
     void testSayHello() {
         String result = helloService.sayHello();
         assertEquals("Hello from Home!", result);
     }
}
