package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.CreateViewRequest;
import com.iqg.enplan.commons.dto.CreateViewResponse;
import com.iqg.enplan.commons.dto.ViewNameResponse;
import com.iqg.enplan.commons.exception.CustomViewRetrievalException;
import com.iqg.enplan.commons.service.CreateViewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for handling operations related to SQL view creation.
 * <p>
 * This controller exposes an endpoint that allows clients to create
 * database views by posting a valid request payload.
 * </p>
 */
@RestController
@RequestMapping("/api/v1/view")
@Tag(name = "View API", description = "Operations related to creating views")
public class CreateViewController {

    private final CreateViewService createViewService;

    /**
     * Constructs a controller with the required service dependency.
     *
     * @param createViewService service responsible for handling view creation logic
     */
    public CreateViewController(CreateViewService createViewService) {
        this.createViewService = createViewService;
    }

    /**
     * Endpoint to create a new view based on the provided request data.
     *
     * @param request a validated CreateViewRequest object containing view details
     * @return a ResponseEntity containing CreateViewResponse with status and message
     */
    @PostMapping("/create")
    @Operation(summary = "Create a view", description = "Creates a new view based on the provided request data")
    public ResponseEntity<CreateViewResponse> createView(@Valid @RequestBody CreateViewRequest request) {
        CreateViewResponse response = createViewService.createView(request);
        return ResponseEntity.ok(response);
    }
    /**
     * Controller endpoint to retrieve all custom view names created via Custom Master Column Selection.
     *
     * @return ResponseEntity containing the view names and status message
     */
    @GetMapping("/custom")
    @Operation(summary = "Get all custom view names", description = "Returns names of all views created via Custom Master Column Selection")
    public ResponseEntity<ViewNameResponse> getAllViews() {
        try {
            ViewNameResponse response = createViewService.getAllCustomViewNames();
            return ResponseEntity.ok(response);
        } catch (CustomViewRetrievalException e) {
            return ResponseEntity.status(500).body(
                    new ViewNameResponse(null, "Error retrieving views: " + e.getMessage())
            );
        }
    }
}