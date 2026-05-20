package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import com.iqg.enplan.settings.configuration.model.WhatsAppGatewayCredentials;
import com.iqg.enplan.settings.configuration.model.SsoConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("BaseControllerUtil Tests")
class BaseControllerUtilTest {

    @Test
    @DisplayName("Test buildSuccessResponse with message only")
    void testBuildSuccessResponse_MessageOnly() {
        Map<String, Object> response = BaseControllerUtil.buildSuccessResponse("Operation successful");
        
        assertTrue((Boolean) response.get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Operation successful", response.get(ControllerConstants.KEY_MESSAGE));
        assertFalse(response.containsKey(ControllerConstants.KEY_DATA));
    }

    @Test
    @DisplayName("Test buildSuccessResponse with message and data")
    void testBuildSuccessResponse_WithData() {
        Object testData = "test data";
        Map<String, Object> response = BaseControllerUtil.buildSuccessResponse("Success", testData);
        
        assertTrue((Boolean) response.get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Success", response.get(ControllerConstants.KEY_MESSAGE));
        assertEquals(testData, response.get(ControllerConstants.KEY_DATA));
    }

    @Test
    @DisplayName("Test buildErrorResponse with message only")
    void testBuildErrorResponse_MessageOnly() {
        Map<String, Object> response = BaseControllerUtil.buildErrorResponse("Error occurred");
        
        assertFalse((Boolean) response.get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Error occurred", response.get(ControllerConstants.KEY_MESSAGE));
        assertFalse(response.containsKey(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test buildErrorResponse with error type and message")
    void testBuildErrorResponse_WithErrorType() {
        Map<String, Object> response = BaseControllerUtil.buildErrorResponse("VALIDATION_ERROR", "Invalid input");
        
        assertFalse((Boolean) response.get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Invalid input", response.get(ControllerConstants.KEY_MESSAGE));
        assertEquals("VALIDATION_ERROR", response.get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test buildNotFoundResponse")
    void testBuildNotFoundResponse() {
        Map<String, Object> response = BaseControllerUtil.buildNotFoundResponse("Resource not found");
        
        assertFalse((Boolean) response.get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Resource not found", response.get(ControllerConstants.KEY_MESSAGE));
        assertEquals(ControllerConstants.ERROR_CONFIG, response.get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test executeWithErrorHandling - success case")
    void testExecuteWithErrorHandling_Success() {
        ResponseEntity<Map<String, Object>> result = BaseControllerUtil.executeWithErrorHandling(
            () -> ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse("Success")),
            "test operation"
        );
        
        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertTrue((Boolean) result.getBody().get(ControllerConstants.KEY_SUCCESS));
    }

    @Test
    @DisplayName("Test executeWithErrorHandling - IllegalArgumentException")
    void testExecuteWithErrorHandling_IllegalArgumentException() {
        ResponseEntity<Map<String, Object>> result = BaseControllerUtil.executeWithErrorHandling(
            () -> {
                throw new IllegalArgumentException("Invalid argument");
            },
            "test operation"
        );
        
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertFalse((Boolean) result.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertEquals(ControllerConstants.ERROR_VALIDATION, result.getBody().get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test executeWithErrorHandling - generic Exception")
    void testExecuteWithErrorHandling_GenericException() {
        ResponseEntity<Map<String, Object>> result = BaseControllerUtil.executeWithErrorHandling(
            () -> {
                throw new RuntimeException("Unexpected error");
            },
            "test operation"
        );
        
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, result.getStatusCode());
        assertFalse((Boolean) result.getBody().get(ControllerConstants.KEY_SUCCESS));
        assertTrue(result.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("test operation"));
    }

    @Test
    @DisplayName("Test executeWithCustomErrorHandling - success case")
    void testExecuteWithCustomErrorHandling_Success() {
        BaseControllerUtil.ExceptionHandler handler = new BaseControllerUtil.ExceptionHandler() {
            @Override
            public ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(BaseControllerUtil.buildErrorResponse(e.getMessage()));
            }
        };
        
        ResponseEntity<Map<String, Object>> result = BaseControllerUtil.executeWithCustomErrorHandling(
            () -> ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse("Success")),
            handler
        );
        
        assertEquals(HttpStatus.OK, result.getStatusCode());
    }

    @Test
    @DisplayName("Test executeWithCustomErrorHandling - IllegalArgumentException")
    void testExecuteWithCustomErrorHandling_IllegalArgumentException() {
        BaseControllerUtil.ExceptionHandler handler = new BaseControllerUtil.ExceptionHandler() {
            @Override
            public ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(BaseControllerUtil.buildErrorResponse(e.getMessage()));
            }
        };
        
        ResponseEntity<Map<String, Object>> result = BaseControllerUtil.executeWithCustomErrorHandling(
            () -> {
                throw new IllegalArgumentException("Invalid");
            },
            handler
        );
        
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertEquals("Invalid", result.getBody().get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test executeWithCustomErrorHandling - RuntimeException")
    void testExecuteWithCustomErrorHandling_RuntimeException() {
        BaseControllerUtil.ExceptionHandler handler = new BaseControllerUtil.ExceptionHandler() {
            @Override
            public ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(BaseControllerUtil.buildErrorResponse(e.getMessage()));
            }
        };
        
        ResponseEntity<Map<String, Object>> result = BaseControllerUtil.executeWithCustomErrorHandling(
            () -> {
                throw new RuntimeException("Runtime error");
            },
            handler
        );
        
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertEquals("Runtime error", result.getBody().get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test executeWithCustomErrorHandling - generic Exception")
    void testExecuteWithCustomErrorHandling_GenericException() {
        BaseControllerUtil.ExceptionHandler handler = new BaseControllerUtil.ExceptionHandler() {
            @Override
            public ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(BaseControllerUtil.buildErrorResponse(e.getMessage()));
            }
        };
        
        ResponseEntity<Map<String, Object>> result = BaseControllerUtil.executeWithCustomErrorHandling(
            () -> {
                throw new RuntimeException("Generic error");
            },
            handler
        );
        
        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        assertEquals("Generic error", result.getBody().get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test mapSmsCredentialsToResponse")
    void testMapSmsCredentialsToResponse() {
        SmsGatewayCredentials credentials = new SmsGatewayCredentials();
        credentials.setId(1L);
        credentials.setGatewayName("Twilio");
        credentials.setPhoneNumber("+1234567890");
        credentials.setIsActive(true);
        LocalDateTime now = LocalDateTime.now();
        credentials.setCreatedAt(now);
        credentials.setUpdatedAt(now);
        
        Map<String, Object> result = BaseControllerUtil.mapSmsCredentialsToResponse(credentials);
        
        assertEquals(1L, result.get("id"));
        assertEquals("Twilio", result.get(ControllerConstants.FIELD_GATEWAY_NAME));
        assertEquals("+1234567890", result.get(ControllerConstants.FIELD_PHONE_NUMBER));
        assertEquals(true, result.get(ControllerConstants.FIELD_IS_ACTIVE));
        assertEquals(now, result.get(ControllerConstants.FIELD_CREATED_AT));
        assertEquals(now, result.get(ControllerConstants.FIELD_UPDATED_AT));
        assertFalse(result.containsKey("accountSid"));
        assertFalse(result.containsKey("authToken"));
    }

    @Test
    @DisplayName("Test mapWhatsAppCredentialsToResponse")
    void testMapWhatsAppCredentialsToResponse() {
        WhatsAppGatewayCredentials credentials = new WhatsAppGatewayCredentials();
        credentials.setId(1L);
        credentials.setGatewayName("Twilio");
        credentials.setPhoneNumber("+1234567890");
        credentials.setIsActive(true);
        LocalDateTime now = LocalDateTime.now();
        credentials.setCreatedAt(now);
        credentials.setUpdatedAt(now);
        
        Map<String, Object> result = BaseControllerUtil.mapWhatsAppCredentialsToResponse(credentials);
        
        assertEquals(1L, result.get("id"));
        assertEquals("Twilio", result.get(ControllerConstants.FIELD_GATEWAY_NAME));
        assertEquals("+1234567890", result.get(ControllerConstants.FIELD_PHONE_NUMBER));
        assertEquals(true, result.get(ControllerConstants.FIELD_IS_ACTIVE));
        assertEquals(now, result.get(ControllerConstants.FIELD_CREATED_AT));
        assertEquals(now, result.get(ControllerConstants.FIELD_UPDATED_AT));
    }

    @Test
    @DisplayName("Test mapSsoConfigToResponse")
    void testMapSsoConfigToResponse() {
        SsoConfig config = new SsoConfig();
        config.setConfigId(1L);
        config.setAuthProtocol("oauth2");
        config.setProviderId(1L);
        config.setIdpUrl("https://login.microsoftonline.com");
        config.setTenantId("tenant123");
        
        Map<String, Object> result = BaseControllerUtil.mapSsoConfigToResponse(config);
        
        assertTrue((Boolean) result.get(ControllerConstants.KEY_SUCCESS));
        assertEquals(1L, result.get(ControllerConstants.FIELD_CONFIG_ID));
        assertEquals("oauth2", result.get(ControllerConstants.FIELD_AUTH_PROTOCOL));
        assertEquals(1L, result.get(ControllerConstants.FIELD_PROVIDER_ID));
        assertEquals("https://login.microsoftonline.com", result.get(ControllerConstants.FIELD_IDP_URL));
        assertEquals("tenant123", result.get(ControllerConstants.FIELD_TENANT_ID));
    }

    @Test
    @DisplayName("Test trimIfNotNull - with value")
    void testTrimIfNotNull_WithValue() {
        assertEquals("test", BaseControllerUtil.trimIfNotNull("test"));
        assertEquals("test", BaseControllerUtil.trimIfNotNull("  test  "));
        assertEquals("", BaseControllerUtil.trimIfNotNull(""));
    }

    @Test
    @DisplayName("Test trimIfNotNull - null value")
    void testTrimIfNotNull_NullValue() {
        assertNull(BaseControllerUtil.trimIfNotNull(null));
    }

    @Test
    @DisplayName("Test maskAccountSid - normal case")
    void testMaskAccountSid_Normal() {
        assertEquals("AC123456...", BaseControllerUtil.maskAccountSid("AC1234567890"));
        assertEquals("AC123456...", BaseControllerUtil.maskAccountSid("AC123456789012345"));
    }

    @Test
    @DisplayName("Test maskAccountSid - short value")
    void testMaskAccountSid_Short() {
        assertEquals("AC12...", BaseControllerUtil.maskAccountSid("AC12"));
        assertEquals("A...", BaseControllerUtil.maskAccountSid("A"));
    }

    @Test
    @DisplayName("Test maskAccountSid - null value")
    void testMaskAccountSid_Null() {
        assertEquals("null", BaseControllerUtil.maskAccountSid(null));
    }

    @Test
    @DisplayName("Test maskApiKey - normal case")
    void testMaskApiKey_Normal() {
        assertEquals("12345678...", BaseControllerUtil.maskApiKey("123456789012345"));
        assertEquals("key12345...", BaseControllerUtil.maskApiKey("key123456789"));
    }

    @Test
    @DisplayName("Test maskApiKey - short value")
    void testMaskApiKey_Short() {
        assertEquals("key12...", BaseControllerUtil.maskApiKey("key12"));
        assertEquals("k...", BaseControllerUtil.maskApiKey("k"));
    }

    @Test
    @DisplayName("Test maskApiKey - null value")
    void testMaskApiKey_Null() {
        assertEquals("null", BaseControllerUtil.maskApiKey(null));
    }

    @Test
    @DisplayName("Test buildValidationResponse - valid")
    void testBuildValidationResponse_Valid() {
        Map<String, Object> response = BaseControllerUtil.buildValidationResponse(
            true, "Valid", "Invalid"
        );
        
        assertTrue((Boolean) response.get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Valid", response.get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test buildValidationResponse - invalid")
    void testBuildValidationResponse_Invalid() {
        Map<String, Object> response = BaseControllerUtil.buildValidationResponse(
            false, "Valid", "Invalid"
        );
        
        assertFalse((Boolean) response.get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Invalid", response.get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test buildBooleanResponse - success")
    void testBuildBooleanResponse_Success() {
        Map<String, Object> response = BaseControllerUtil.buildBooleanResponse(
            true, "Sent", "Failed"
        );
        
        assertTrue((Boolean) response.get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Sent", response.get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test buildBooleanResponse - failure")
    void testBuildBooleanResponse_Failure() {
        Map<String, Object> response = BaseControllerUtil.buildBooleanResponse(
            false, "Sent", "Failed"
        );
        
        assertFalse((Boolean) response.get(ControllerConstants.KEY_SUCCESS));
        assertEquals("Failed", response.get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test VALIDATION_EXCEPTION_HANDLER - IllegalArgumentException")
    void testValidationExceptionHandler_IllegalArgumentException() {
        IllegalArgumentException e = new IllegalArgumentException("Invalid input");
        ResponseEntity<Map<String, Object>> response = 
            BaseControllerUtil.VALIDATION_EXCEPTION_HANDLER.handleValidationError(e);
        
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(ControllerConstants.ERROR_VALIDATION, response.getBody().get(ControllerConstants.KEY_ERROR));
        assertEquals("Invalid input", response.getBody().get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test VALIDATION_EXCEPTION_HANDLER - RuntimeException")
    void testValidationExceptionHandler_RuntimeException() {
        RuntimeException e = new RuntimeException("Runtime error");
        ResponseEntity<Map<String, Object>> response = 
            BaseControllerUtil.VALIDATION_EXCEPTION_HANDLER.handleRuntimeException(e);
        
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("VALIDATION_FAILED", response.getBody().get(ControllerConstants.KEY_ERROR));
        assertEquals("Runtime error", response.getBody().get(ControllerConstants.KEY_MESSAGE));
    }

    @Test
    @DisplayName("Test SEND_OPERATION_EXCEPTION_HANDLER - IllegalArgumentException")
    void testSendOperationExceptionHandler_IllegalArgumentException() {
        IllegalArgumentException e = new IllegalArgumentException("Invalid");
        ResponseEntity<Map<String, Object>> response = 
            BaseControllerUtil.SEND_OPERATION_EXCEPTION_HANDLER.handleValidationError(e);
        
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(ControllerConstants.ERROR_VALIDATION, response.getBody().get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test SEND_OPERATION_EXCEPTION_HANDLER - RuntimeException")
    void testSendOperationExceptionHandler_RuntimeException() {
        RuntimeException e = new RuntimeException("Send failed");
        ResponseEntity<Map<String, Object>> response = 
            BaseControllerUtil.SEND_OPERATION_EXCEPTION_HANDLER.handleRuntimeException(e);
        
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("SEND_FAILED", response.getBody().get(ControllerConstants.KEY_ERROR));
    }

    @Test
    @DisplayName("Test ExceptionHandler default methods")
    void testExceptionHandler_DefaultMethods() {
        BaseControllerUtil.ExceptionHandler handler = new BaseControllerUtil.ExceptionHandler() {
            @Override
            public ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(BaseControllerUtil.buildErrorResponse(e.getMessage()));
            }
        };
        
        RuntimeException runtimeEx = new RuntimeException("Runtime error");
        ResponseEntity<Map<String, Object>> runtimeResponse = handler.handleRuntimeException(runtimeEx);
        assertEquals(HttpStatus.BAD_REQUEST, runtimeResponse.getStatusCode());
        assertEquals("Runtime error", runtimeResponse.getBody().get(ControllerConstants.KEY_MESSAGE));
        
        Exception genericEx = new RuntimeException("Generic error");
        ResponseEntity<Map<String, Object>> genericResponse = handler.handleException(genericEx);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, genericResponse.getStatusCode());
        assertTrue(genericResponse.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("Generic error"));
    }

    @Test
    @DisplayName("Test ExceptionHandler handleException with checked exception")
    void testExceptionHandler_CheckedException() {
        BaseControllerUtil.ExceptionHandler handler = new BaseControllerUtil.ExceptionHandler() {
            @Override
            public ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(BaseControllerUtil.buildErrorResponse(e.getMessage()));
            }
        };
        
        Exception checkedEx = new java.io.IOException("IO error");
        ResponseEntity<Map<String, Object>> response = handler.handleException(checkedEx);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertTrue(response.getBody().get(ControllerConstants.KEY_MESSAGE).toString().contains("IO error"));
    }
}

