package com.iqg.enplan.commons.exception;

/**
 * Custom runtime exception thrown when saving data fails due to invalid input or conditions.
 * <p>
 * This exception indicates that the data provided for saving does not meet the required criteria,
 * and the save operation cannot proceed.
 * </p>
 */
public class InvalidSaveDataException extends RuntimeException {

    /**
     * Constructs a new {@code InvalidSaveDataException} with the specified detail message.
     *
     * @param message the detail message explaining the reason for the exception
     */
    public InvalidSaveDataException(String message) {
        super(message);
    }
}
