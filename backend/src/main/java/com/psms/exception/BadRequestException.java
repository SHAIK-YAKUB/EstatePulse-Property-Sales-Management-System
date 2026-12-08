package com.psms.exception;

/**
 * Thrown when a business rule or request payload validation fails (maps to HTTP 400).
 */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
