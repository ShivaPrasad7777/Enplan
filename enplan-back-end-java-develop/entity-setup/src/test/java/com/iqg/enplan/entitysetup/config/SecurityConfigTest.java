package com.iqg.enplan.entitysetup.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = SecurityConfigTest.DummyController.class)
@Import(SecurityConfig.class)
@AutoConfigureMockMvc(addFilters = true)
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @RestController
    static class DummyController {
        @PostMapping("/api/test")
        public ResponseEntity<String> postApi() {
            return ResponseEntity.ok("ok");
        }
        @PostMapping("/other/test")
        public ResponseEntity<String> postOther() {
            return ResponseEntity.ok("ok");
        }
    }

    @Test
    void postToOtherWithoutCsrf_shouldBeForbidden() throws Exception {
        mockMvc.perform(post("/other/test"))
                .andExpect(status().isForbidden());
    }
}
