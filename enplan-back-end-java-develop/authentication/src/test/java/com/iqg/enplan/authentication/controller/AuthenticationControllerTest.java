package com.iqg.enplan.authentication.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthenticationController.class)
class AuthenticationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void index_shouldReturnRunningMessage() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(content().string("✅ Authentication service is running!"));
    }

    @Test
    void checking_shouldReturnCheckingMessage() throws Exception {
        mockMvc.perform(get("/checking"))
                .andExpect(status().isOk())
                .andExpect(content().string("Testing Checking testSchedulers For Authentication Service is up and running Currently in Update Mode"));
    }

    @Test
    void checkingUpdate_shouldReturnUpdateMessage() throws Exception {
        mockMvc.perform(get("/checkingUpdate"))
                .andExpect(status().isOk())
                .andExpect(content().string("Testing  Authentication Service is up and running Currently in Update Mode"));
    }
}

