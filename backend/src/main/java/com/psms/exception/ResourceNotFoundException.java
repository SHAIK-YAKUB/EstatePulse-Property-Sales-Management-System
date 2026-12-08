package com.psms.exception;

/**
 * Thrown when a requested database record cannot be found (maps to HTTP 404).
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
