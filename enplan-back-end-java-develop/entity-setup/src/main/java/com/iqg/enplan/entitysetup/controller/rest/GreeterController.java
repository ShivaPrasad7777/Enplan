package com.iqg.enplan.entitysetup.controller.rest;

import com.iqg.enplan.entitysetup.grpc.GreeterGrpc;
import com.iqg.enplan.entitysetup.grpc.HelloReply;
import com.iqg.enplan.entitysetup.grpc.HelloReplyWithDetails;
import com.iqg.enplan.entitysetup.grpc.HelloRequest;
import com.iqg.enplan.entitysetup.grpc.HelloRequestWithDetails;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashMap;
import java.util.Map;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

/**
 * REST controller that acts as a client for the gRPC service.
 * Used to verify that the gRPC service is working properly.
 */
@RestController
@RequestMapping("/api/grpc-test")
@Tag(name = "Greeter API", description = "API endpoints for testing gRPC greeter service")
@CrossOrigin(origins = {
    "http://localhost:3000", 
    "http://localhost:3001", 
    "http://localhost:8080", 
    "http://127.0.0.1:3000", 
    "http://127.0.0.1:3001", 
    "http://127.0.0.1:8080",
    "http://172.16.20.116:3000",  // NOSONAR: Hardcoded IP addresses are safe - these are internal network IPs for test/prod environments
    "http://172.16.20.116:*",     // NOSONAR: Hardcoded IP addresses are safe - these are internal network IPs for test/prod environments
    "http://172.16.20.118:3000",  // NOSONAR: Hardcoded IP addresses are safe - these are internal network IPs for test/prod environments
    "http://172.16.20.118:*"      // NOSONAR: Hardcoded IP addresses are safe - these are internal network IPs for test/prod environments
}, allowCredentials = "true")
public class GreeterController {

    private static final Logger logger = LoggerFactory.getLogger(GreeterController.class);
    private static final String TIMESTAMP_KEY = "timestamp";
    private static final String SOURCE_KEY = "source";
    private static final String ERROR_KEY = "error";
    private static final String SOURCE_VALUE = "gRPC service";

    private final GreeterGrpc.GreeterBlockingStub greeterStub;
    
    /**
     * Constructor with dependency injection of the gRPC client stub
     * @param greeterBlockingStub The gRPC client stub for the Greeter service
     */
    public GreeterController(GreeterGrpc.GreeterBlockingStub greeterBlockingStub) {
        this.greeterStub = greeterBlockingStub;
        logger.info("GreeterController initialized with stub: {}", 
            greeterBlockingStub != null ? greeterBlockingStub.getClass().getName() : "null");
    }
    
    /**
     * Endpoint that calls the gRPC service and returns the response.
     * 
     * @param name Name to pass to the greeter service
     * @return Response from the gRPC service
     */
    @Operation(
        summary = "Get a greeting message",
        description = "Calls the gRPC greeter service and returns a personalized greeting message"
    )
    @ApiResponses(value = {
        @ApiResponse(
            responseCode = "200", 
            description = "Successfully retrieved greeting",
            content = @Content(mediaType = "application/json", 
            schema = @Schema(implementation = Map.class))
        ),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/hello")
    public ResponseEntity<Map<String, String>> sayHello(
            @Parameter(description = "Name to include in the greeting") 
            @RequestParam(defaultValue = "") String name) {
        
        if (name == null) {
            name = "";
        }
        
        logger.info("REST endpoint called with name: {}", name);
        
        try {
            HelloRequest request = HelloRequest.newBuilder()
                    .setName(name)
                    .build();
                    
            HelloReply reply = callGrpcSayHello(request);
            
            Map<String, String> response = buildSuccessResponse();
            response.put("message", reply.getMessage());
            
            logger.info("Received response from gRPC service: {}", reply.getMessage());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error calling gRPC service", e);
            return ResponseEntity.status(500).body(buildErrorResponse("Failed to get greeting from gRPC service"));
        }
    }
    
    /**
     * Protected method that can be overridden in tests
     */
    protected HelloReply callGrpcSayHello(HelloRequest request) {
        return greeterStub.sayHello(request);
    }
    
    /**
     * Endpoint that calls the gRPC service with detailed information.
     * 
     * @param name Name to pass to the greeter service
     * @param department Department of the user
     * @param id User ID
     * @return Response from the gRPC service with details
     */
    @Operation(
        summary = "Get a detailed greeting message",
        description = "Calls the gRPC greeter service and returns a personalized greeting message with additional details"
    )
    @ApiResponses(value = {
        @ApiResponse(
            responseCode = "200", 
            description = "Successfully retrieved detailed greeting",
            content = @Content(mediaType = "application/json", 
            schema = @Schema(implementation = Map.class))
        ),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/hello-details")
    public ResponseEntity<Map<String, String>> sayHelloWithDetails(
            @Parameter(description = "Name to include in the greeting") 
            @RequestParam(defaultValue = "") String name,
            @Parameter(description = "Department of the user") 
            @RequestParam(defaultValue = "") String department,
            @Parameter(description = "User ID") 
            @RequestParam(defaultValue = "0") Integer id) {
        
        if (name == null) {
            name = "";
        }
        if (department == null) {
            department = "";
        }
        if (id == null) {
            id = 0;
        }
        
        logger.info("REST endpoint called with name: {}, department: {}, id: {}", name, department, id);
        
        try {
            HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                    .setName(name)
                    .setDepartment(department)
                    .setId(id)
                    .build();
                    
            HelloReplyWithDetails reply = callGrpcSayHelloWithDetails(request);
            
            Map<String, String> response = buildSuccessResponse();
            response.put("message", reply.getMessage());
            response.put("greetingTime", reply.getGreetingTime());
            response.put("requestId", reply.getRequestId());
            
            logger.info("Received detailed response from gRPC service: {}", reply.getMessage());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error calling gRPC service with details", e);
            return ResponseEntity.status(500).body(buildErrorResponse("Failed to get detailed greeting from gRPC service"));
        }
    }
    
    /**
     * Protected method that can be overridden in tests
     */
    protected HelloReplyWithDetails callGrpcSayHelloWithDetails(HelloRequestWithDetails request) {
        return greeterStub.sayHelloWithDetails(request);
    }
    
    /**
     * Builds a common success response with standard fields.
     *
     * @return Map containing common success response fields
     */
    private Map<String, String> buildSuccessResponse() {
        Map<String, String> response = new HashMap<>();
        response.put(SOURCE_KEY, SOURCE_VALUE);
        response.put(TIMESTAMP_KEY, getCurrentTimestamp());
        return response;
    }
    
    /**
     * Builds a common error response with standard fields.
     *
     * @param errorMessage The error message to include
     * @return Map containing common error response fields
     */
    private Map<String, String> buildErrorResponse(String errorMessage) {
        Map<String, String> errorResponse = new HashMap<>();
        errorResponse.put(ERROR_KEY, errorMessage);
        errorResponse.put(TIMESTAMP_KEY, getCurrentTimestamp());
        return errorResponse;
    }
    
    /**
     * Gets the current timestamp as a string.
     *
     * @return Current timestamp as string
     */
    private String getCurrentTimestamp() {
        return java.time.LocalDateTime.now().toString();
    }
}
