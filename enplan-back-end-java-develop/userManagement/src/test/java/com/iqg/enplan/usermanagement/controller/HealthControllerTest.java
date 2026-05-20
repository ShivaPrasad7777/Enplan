package com.iqg.enplan.usermanagement.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.http.MediaType;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(SpringExtension.class)
class HealthControllerTest {

    @Test
    @DisplayName("direct call returns expected string")
    void directCall_returnsExpectedString() {
        HealthController controller = new HealthController();
        String resp = controller.health();
        assertThat(resp).isNotNull();
        assertThat(resp).contains("UserManagement service is up and running");
    }

    @Test
    @DisplayName("GET /health mapped and returns 200 with expected body using MockMvc")
    void mockMvc_getHealth_returns200AndBody() throws Exception {
        HealthController controller = new HealthController();
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(controller).build();

        mockMvc.perform(MockMvcRequestBuilders.get("/health").accept(MediaType.TEXT_PLAIN))
                .andExpect(status().isOk())
                .andExpect(content().string("UserManagement service is up and running!"));
    }

    @Test
    @DisplayName("multiple invocations return consistent result")
    void multipleInvocations_consistent() {
        HealthController controller = new HealthController();
        for (int i = 0; i < 5; i++) {
            String resp = controller.health();
            assertThat(resp).startsWith("UserManagement");
            assertThat(resp.length()).isGreaterThan(10);
        }
    }
}
