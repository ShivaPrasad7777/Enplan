package com.iqg.enplan.commons.exception;

import com.iqg.enplan.commons.controller.MasterRelationshipController;
import com.iqg.enplan.commons.service.MasterRelationshipService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.doThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Unit tests for {@link GlobalExceptionHandler}.
 */
@WebMvcTest(controllers = MasterRelationshipController.class)
class GlobalExceptionHandlerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private MasterRelationshipService service;

    @Test
    void testHandleInvalidSaveDataException() throws Exception {
        String requestJson = """
            {
              "tableName": "view_relationships",
              "csvData": ["_ops|_id|parent|child"],
              "hasHeaders": true,
              "uniqueColumn": "_id"
            }
            """;

        doThrow(new InvalidSaveDataException("Invalid relationship config"))
                .when(service).saveData(org.mockito.ArgumentMatchers.any());

        mockMvc.perform(post("/api/v1/relationship/saveData")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Invalid relationship config"));
    }

    @Test
    void testHandleGenericException() throws Exception {
        String requestJson = """
            {
              "tableName": "view_relationships",
              "csvData": ["_ops|_id|parent|child"],
              "hasHeaders": true,
              "uniqueColumn": "_id"
            }
            """;

        doThrow(new RuntimeException("Something went wrong"))
                .when(service).saveData(org.mockito.ArgumentMatchers.any());

        mockMvc.perform(post("/api/v1/relationship/saveData")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.status").value(500))
                .andExpect(jsonPath("$.message").value("Internal server error: Something went wrong"));
    }
}