package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields kept for serialization and public API compatibility
public class AuthenticatorDetailsDto {
    private String authenticatorType; // Google, Microsoft, Authy
    
    /**
     * Time sync tolerance in time steps (default: 1 = 30 seconds)
     * 
     * NOTE: Only used for TOTP-based authenticators (Google, Authy, etc.)
     * NOT used for Microsoft Authenticator (uses push notifications, not TOTP codes)
     */
    private Integer timeSyncTolerance;
    
    /**
     * Minimum digits required for OTP (6, 7, or 8 digits)
     * 
     * NOTE: Only used for TOTP-based authenticators (Google, Authy, etc.)
     * NOT used for Microsoft Authenticator (uses push notifications with number matching, not TOTP codes)
     */
    private String minimumDigitsRequired;
    
    // Alias for minimumDigitsRequired - maps to same field
    // This allows using "otpDigits" in JSON requests
    public Integer getOtpDigits() {
        if (minimumDigitsRequired != null && !minimumDigitsRequired.isEmpty()) {
            try {
                return Integer.parseInt(minimumDigitsRequired);
            } catch (NumberFormatException e) {
                return 6; // Default
            }
        }
        return 6; // Default
    }
    
    public void setOtpDigits(Integer otpDigits) {
        if (otpDigits != null) {
            this.minimumDigitsRequired = String.valueOf(otpDigits);
        }
    }
}
