package com.iqg.enplan.commons.exception;

import com.iqg.enplan.commons.dto.MasterRelationshipResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Global exception handler for catching and formatting exceptions across the entire application.
 * <p>
 * This class handles custom application exceptions as well as generic exceptions
 * and returns consistent error responses with appropriate HTTP status codes.
 * </p>
 */
@ControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Handles custom {@link InvalidSaveDataException} thrown when data validation fails.
     *
     * @param ex the {@link InvalidSaveDataException} thrown during processing
     * @return {@link ResponseEntity} with a 400 BAD_REQUEST status and descriptive message
     */
    @ExceptionHandler(InvalidSaveDataException.class)
    public ResponseEntity<MasterRelationshipResponse> handleInvalidSaveData(InvalidSaveDataException ex) {
        return new ResponseEntity<>(new MasterRelationshipResponse(400, ex.getMessage()), HttpStatus.BAD_REQUEST);
    }

    /**
     * Handles all other uncaught exceptions to prevent internal details from leaking to the client.
     *
     * @param ex the {@link Exception} thrown
     * @return {@link ResponseEntity} with a 500 INTERNAL_SERVER_ERROR status and generic error message
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<MasterRelationshipResponse> handleGenericException(Exception ex) {
        return new ResponseEntity<>(
                new MasterRelationshipResponse(500, "Internal server error: " + ex.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
        );
    }
}
