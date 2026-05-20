package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.TableResponse;
import com.iqg.enplan.commons.service.TableService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@Tag(name = "Table API", description = "Operations related to database tables")
public class TableController {
    private static final Logger log = LoggerFactory.getLogger(TableController.class);
    private final TableService tableService;

    public TableController(TableService tableService) {
        this.tableService = tableService;
    }
    /**
     * GET endpoint to retrieve metadata for all database tables.
     * <p>
     * This includes the table name, schema, and description. The data is fetched
     * using a service that runs a SQL query on PostgreSQL system catalogs.
     * </p>
     *
     * @return a {@link ResponseEntity} containing a {@link TableResponse} object
     */
    @GetMapping("/tables")
    @Operation(summary = "Get all tables", description = "Retrieves metadata for all available tables in the database.")
    public ResponseEntity<TableResponse> getAllTables() {
        log.info("Received request to get all tables");
        TableResponse response = tableService.getAllTables();
        return ResponseEntity.ok(response);
    }
}
