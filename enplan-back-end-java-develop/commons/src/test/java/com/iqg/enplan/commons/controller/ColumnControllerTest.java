package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.ColumnResponse;
import com.iqg.enplan.commons.service.ColumnService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.util.Collections;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ColumnControllerTest {

    private ColumnService columnService;
    private ColumnController columnController;

    @BeforeEach
    void setup() {
        columnService = mock(ColumnService.class);
        columnController = new ColumnController(columnService);
    }

    @Test
    @DisplayName("Should return column metadata successfully without using MockMvc")
    void getColumnsByTableName_ReturnsSuccess() {
        // Given
        String tableName = "my_table";
        ColumnResponse mockResponse = new ColumnResponse(
                tableName,
                Collections.singletonList(Map.of("column_name", "id")),
                1,
                "SUCCESS"
        );
        when(columnService.getColumnsByTableName(tableName)).thenReturn(mockResponse);
        ResponseEntity<ColumnResponse> responseEntity = columnController.getColumnsByTableName(tableName);
      assertNotNull(responseEntity);
    }
}
