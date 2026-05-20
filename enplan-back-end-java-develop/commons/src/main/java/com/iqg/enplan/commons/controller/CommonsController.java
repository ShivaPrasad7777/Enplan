package com.iqg.enplan.commons.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/commons")
public class CommonsController {

    @GetMapping("/")
    public String hello() {
        return "Common Service is Running!";
    }

    @GetMapping("/status")
    public String status() {
        return "Status Ok Common Service is up and running";
    }
    @GetMapping("/testing")
    public String testing() {
        return "Testing Common Service is Up and Running";
    }
   @GetMapping("/testSchedulersCommon")
    public String testSchedulers() {
        return "Testing testSchedulers for Commons";
   }
   @GetMapping("/health")
    public String health() {
        return "Health Check OK - Commons Service is Healthy.";
   }

}
