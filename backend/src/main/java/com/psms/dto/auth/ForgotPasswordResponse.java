package com.psms.dto.auth;

import java.time.LocalDateTime;

/**
 * Response for POST /api/auth/forgot-password including the dev-mode reset link.
 */
public class ForgotPasswordResponse {

    private String message;
    private String devResetToken;
    private String devResetLink;
    private LocalDateTime expiresAt;

    public ForgotPasswordResponse() {
    }

    public ForgotPasswordResponse(
            String message,
            String devResetToken,
            String devResetLink,
            LocalDateTime expiresAt) {
        this.message = message;
        this.devResetToken = devResetToken;
        this.devResetLink = devResetLink;
        this.expiresAt = expiresAt;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getDevResetToken() {
        return devResetToken;
    }

    public void setDevResetToken(String devResetToken) {
        this.devResetToken = devResetToken;
    }

    public String getDevResetLink() {
        return devResetLink;
    }

    public void setDevResetLink(String devResetLink) {
        this.devResetLink = devResetLink;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }
}
