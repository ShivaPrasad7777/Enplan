package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.HierarchyResponse;
import com.iqg.enplan.commons.service.MasterHierarchyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for managing master configuration hierarchies.
 * <p>
 * This controller exposes an API endpoint to retrieve the complete parent hierarchy
 * for a given child view name. The hierarchy represents relationships configured
 * between different views or masters.
 */
@RestController
@RequestMapping("/api/hierarchy")
@Tag(name = "Master Hierarchy API", description = "Operations related to configuration hierarchies")
public class MasterHierarchyController {

    /**
     * Service responsible for handling hierarchy operations such as fetching parent relationships.
     */
    private final MasterHierarchyService hierarchyService;

    /**
     * Constructs the controller with the required {@link MasterHierarchyService} dependency.
     *
     * @param hierarchyService service layer responsible for hierarchy-related operations
     */
    @Autowired
    public MasterHierarchyController(MasterHierarchyService hierarchyService) {
        this.hierarchyService = hierarchyService;
    }

    /**
     * Retrieves the complete parent hierarchy for the specified child view name.
     * <p>
     * The hierarchy provides details of all parent views (immediate parent, grandparent, etc.)
     * based on the configured relationships. Supports multiple levels of hierarchy.
     *
     * @param childName the name of the child view for which the hierarchy is requested
     * @return {@link ResponseEntity} containing the {@link HierarchyResponse} with full parent hierarchy details
     */
    @GetMapping("/{childName}")
    @Operation(summary = "Get parent hierarchy by child name",
            description = "Returns the complete parent hierarchy for the specified child configuration. Supports multi-level hierarchy.")
    public ResponseEntity<HierarchyResponse> getHierarchy(@PathVariable String childName) {
        HierarchyResponse response = hierarchyService.getParentHierarchy(childName);
        return ResponseEntity.ok(response);
    }
    @Operation(summary = "Get hierarchies starting from leaf children",
            description = "Automatically detects the deepest child nodes and returns all full parent hierarchies.")
    @GetMapping("/leaf-hierarchies")
    public ResponseEntity<List<HierarchyResponse>> getAllLeafHierarchies() {
        List<HierarchyResponse> hierarchies = hierarchyService.getAllHierarchiesFromLeafChildren();
        return ResponseEntity.ok(hierarchies);
    }
}