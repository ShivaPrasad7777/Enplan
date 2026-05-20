package com.iqg.eplan.admin.controller;
// test
import com.iqg.eplan.admin.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin")
public class AdminController {
 private final AuthService authService;

    public AdminController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/")
    public String hello() {
        return "Admin Service is Running!";
    }
    @GetMapping("/get-users")
    public ResponseEntity<String> getUsers() {
        String token = authService.authenticate();
        String users = authService.fetchUsers(token);
        return ResponseEntity.ok(users);
    }
    @GetMapping("/status")
    public String status(){
        return "Status Ok Admin Service is up and running";
    }
  @GetMapping("/checkingAdmin")
    public String checking() {
        return "Admin Service is Checking and Working!";
  }
  @GetMapping("/testSchedulers")
    public String testSchedulers() {
        return "Testing testSchedulers for Admin Service is up and running Currently in Update Mode";
  }
}
