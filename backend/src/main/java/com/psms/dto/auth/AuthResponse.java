package com.psms.dto.auth;

/**
 * Response returned after successful authentication containing the JWT and user profile.
 */
public class AuthResponse {

    private String token;
    private String tokenType = "Bearer";
    private long expiresInMs;
    private boolean rememberMe;
    private UserProfileResponse user;

    public AuthResponse() {
    }

    public AuthResponse(String token, long expiresInMs, boolean rememberMe, UserProfileResponse user) {
        this.token = token;
        this.expiresInMs = expiresInMs;
        this.rememberMe = rememberMe;
        this.user = user;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public void setTokenType(String tokenType) {
        this.tokenType = tokenType;
    }

    public long getExpiresInMs() {
        return expiresInMs;
    }

    public void setExpiresInMs(long expiresInMs) {
        this.expiresInMs = expiresInMs;
    }

    public boolean isRememberMe() {
        return rememberMe;
    }

    public void setRememberMe(boolean rememberMe) {
        this.rememberMe = rememberMe;
    }

    public UserProfileResponse getUser() {
        return user;
    }

    public void setUser(UserProfileResponse user) {
        this.user = user;
    }
}
