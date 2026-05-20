package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.*;
import com.iqg.enplan.commons.model.InsertNewMaster;
import com.iqg.enplan.commons.model.ReplaceChildRequest;
import com.iqg.enplan.commons.model.ReplaceParentRequest;
import com.iqg.enplan.commons.model.SaveDataRequest;
import com.iqg.enplan.commons.service.MasterRelationshipService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for managing parent-child view relationships.
 * <p>
 * Provides API endpoint to save validated relationships between views/tables.
 * </p>
 */
@RestController
@RequestMapping("/api/v1/relationship")
@Tag(name = "Master Relationship API", description = "APIs for managing parent-child relationships between views")
public class MasterRelationshipController {

    private final MasterRelationshipService service;

    /**
     * Constructs the controller with the required service dependency.
     *
     * @param service Service layer handling relationship validation and persistence
     */
    public MasterRelationshipController(MasterRelationshipService service) {
        this.service = service;
    }

    /**
     * API to save a new parent-child relationship after performing validations.
     * <p>
     * Validates input for non-empty fields, ensures no duplicate or conflicting entries,
     * and prevents circular dependencies in the relationships.
     * </p>
     *
     * @param request Request body containing parent and child view names
     * @return Standard response with success message and status code
     */
    @Operation(summary = "Save parent-child relationship")
    @PostMapping("/saveData")
    public ResponseEntity<MasterRelationshipResponse> saveData(@Valid @RequestBody SaveDataRequest request) {
        service.saveData(request);
        return ResponseEntity.ok(new MasterRelationshipResponse(200, "Data saved successfully"));
    }
    /**
     * Delete parent-child relationship.
     *
     * @param request Contains parent and child view names
     * @return Deletion result
     */
    @Operation(summary = "Delete relationship", description = "Delete parent-child view relationship")
    @DeleteMapping("/hierarchy/delete")
    public ResponseEntity<DeleteRelationShipResponse> deleteRelationship(@RequestBody SaveDataRequest request) {
        DeleteRelationShipResponse response = service.deleteRelationship(
                request.getParentViewName(), request.getChildViewName());

        if (response.isDeleted()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }
    /**
     * Inserts a new master between an existing parent and child view in the master hierarchy.
     *
     * @param request the request containing parent, new, and child view names
     * @return a ResponseEntity with {@link InsertMasterResponse} indicating the result of the operation:
     *         - 200 OK with response if inserted successfully
     *         - 400 Bad Request with response if insertion failed
     */
    @PostMapping("/insert-between")
    @Operation(summary = "Insert a new master between parent and child")
    public ResponseEntity<InsertMasterResponse> insertBetween(@RequestBody InsertNewMaster request) {
        InsertMasterResponse response = service.insertBetween(
                request.getParentViewName(),
                request.getNewViewName(),
                request.getChildViewName()
        );
        return response.isInserted() ? ResponseEntity.ok(response)
                : ResponseEntity.badRequest().body(response);
    }
    /**
     * REST controller endpoint to replace the parent of a given child view in the master relationship hierarchy.
     *
     * @param request the {@link ReplaceParentRequest} containing old parent, new parent, and child view names
     * @return {@link ResponseEntity} containing {@link ReplaceParentRequest} indicating the result of the operation
     */
    @PostMapping("/replace-parent")
    @Operation(summary = "Replace parent master")
    public ResponseEntity<ReplaceRelationResponse> replaceParent(@RequestBody ReplaceParentRequest request) {
        ReplaceRelationResponse response = service.replaceParent(
                request.getOldParentMaster(), request.getNewParentMaster(), request.getChildMaster()
        );
        return ResponseEntity.ok(response);
    }


    /**
     * Replaces an existing child view under a parent with a new child view.
     *
     * @param request the request containing parent, old child, and new child
     * @return response indicating whether the replacement was successful
     */
    @PostMapping("/replace-child")
    @Operation(summary = "Replace a child view under a parent view")
    public ResponseEntity<ReplaceRelationResponse> replaceChild(@RequestBody ReplaceChildRequest request) {
        ReplaceRelationResponse response = service.replaceChild(
                request.getParentMaster(),
                request.getOldChildMaster(),
                request.getNewChildMaster()
        );
        return ResponseEntity.ok(response);
    }

}