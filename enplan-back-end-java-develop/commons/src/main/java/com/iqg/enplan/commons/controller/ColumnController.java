package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.ColumnResponse;
import com.iqg.enplan.commons.service.ColumnService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
/**
 * REST controller for handling column metadata operations.
 */
@RestController
@RequestMapping("/api")
@Tag(name = "Column API", description = "Operations related to table columns")
public class ColumnController {
    private final ColumnService columnService;

    /**
     * Constructs the controller with the provided {@link ColumnService}.
     *
     * @param columnService the service used to retrieve column metadata
     */
    public ColumnController(ColumnService columnService) {
        this.columnService = columnService;
    }
    /**
     * Retrieves column metadata for a specific table.
     *
     * @param tableName the name of the table for which to retrieve column metadata
     * @return a {@link ResponseEntity} containing the {@link ColumnResponse} with column metadata
     */
    @GetMapping("/columns")
    @Operation(summary = "Get columns by table name", description = "Retrieves column metadata for a specific table.")
    public ResponseEntity<ColumnResponse> getColumnsByTableName(@RequestParam String tableName) {
        ColumnResponse response = columnService.getColumnsByTableName(tableName);
        return ResponseEntity.ok(response);
    }
}

