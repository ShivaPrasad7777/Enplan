package com.iqg.enplan.settings.configuration.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * DTO for SSO configuration validation responses.
 * Contains the validation results and any issues found during validation.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields are part of API/tests/serialization; retaining to avoid breaking compatibility
public class SsoValidationResponse {
    /**
     * Optional override for validity (internal). API should expose computed validity via {@link #getValid()}.
     */
    @JsonIgnore
    private Boolean valid; // if non-null, overrides computed validity

    /**
     * Indicates whether the validation was successful.
     * If `valid` is explicitly set (e.g., via factory methods), use it;
     * otherwise compute from presence of errors.
     */
    @JsonIgnore
    public boolean isValid() {
        return computeValid();
    }

    /**
     * JSON-facing validity field. Always returns a non-null value so clients don't see `"valid": null`.
     */
    @JsonProperty("valid")
    public Boolean getValid() {
        return computeValid();
    }

    private boolean computeValid() {
        if (this.valid != null) {
            return this.valid.booleanValue();
        }
        return this.errors == null || this.errors.isEmpty();
    }

    /**
     * The provider that was validated.
     */
    private String provider;

    /**
     * The configuration ID that was validated (if applicable).
     */
    private Long configId;

    /**
     * Summary message of the validation result.
     */
    private String message;

    /**
     * List of validation errors found.
     */
    @Builder.Default
    private List<ValidationError> errors = new ArrayList<>();

    /**
     * List of validation warnings (non-critical issues).
     */
    @Builder.Default
    private List<ValidationWarning> warnings = new ArrayList<>();

    /**
     * Timestamp when the validation was performed.
     */
    @Builder.Default
    private LocalDateTime validatedAt = LocalDateTime.now();

    /**
     * Details of individual validation checks performed.
     */
    @Builder.Default
    private List<ValidationCheck> validationChecks = new ArrayList<>();

    /**
     * Connection test results.
     */
    private ConnectionTestResult connectionTest;

    /**
     * Certificate validation results (if applicable).
     */
    private CertificateValidationResult certificateValidation;

    /**
     * Endpoint availability results.
     */
    private Map<String, EndpointStatus> endpointStatuses;

    /**
     * The validated configuration details.
     */
    private ValidatedConfiguration validatedConfig;

    /**
     * Recommendations for improving the configuration.
     */
    @Builder.Default
    private List<String> recommendations = new ArrayList<>();

    /**
     * The validation duration in milliseconds.
     */
    private Long validationDurationMs;

    /**
     * Compatibility constructor matching older all-args order used in tests.
     * This constructor omits the optional `valid` override and leaves it null
     * so that `isValid()` is computed from errors.
     */
    public SsoValidationResponse(String provider, Long configId, String message,
                                 List<ValidationError> errors, List<ValidationWarning> warnings,
                                 LocalDateTime validatedAt, List<ValidationCheck> validationChecks,
                                 ConnectionTestResult connectionTest, CertificateValidationResult certificateValidation,
                                 Map<String, EndpointStatus> endpointStatuses, ValidatedConfiguration validatedConfig,
                                 List<String> recommendations, Long validationDurationMs) {
        this.valid = null;
        this.provider = provider;
        this.configId = configId;
        this.message = message;
        this.errors = errors != null ? errors : new ArrayList<>();
        this.warnings = warnings != null ? warnings : new ArrayList<>();
        this.validatedAt = validatedAt;
        this.validationChecks = validationChecks != null ? validationChecks : new ArrayList<>();
        this.connectionTest = connectionTest;
        this.certificateValidation = certificateValidation;
        this.endpointStatuses = endpointStatuses;
        this.validatedConfig = validatedConfig;
        this.recommendations = recommendations != null ? recommendations : new ArrayList<>();
        this.validationDurationMs = validationDurationMs;
    }

    /**
     * Inner class representing a validation error.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ValidationError {
        private String field;
        private String errorCode;
        private String message;
        private String severity; // "CRITICAL", "HIGH", "MEDIUM", "LOW"
    }

    /**
     * Inner class representing a validation warning.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ValidationWarning {
        private String field;
        private String warningCode;
        private String message;
        private String recommendation;
    }

    /**
     * Inner class representing a single validation check.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ValidationCheck {
        private String checkName;
        private boolean passed;
        private String message;
        private Long durationMs;
    }

    /**
     * Inner class representing connection test results.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ConnectionTestResult {
        private boolean successful;
        private Integer responseTimeMs;
        private String responseCode;
        private String errorMessage;
        private Map<String, String> headers;
    }

    /**
     * Inner class representing certificate validation results.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CertificateValidationResult {
        @Builder.Default
        private boolean valid = true;
        
        public boolean isValid() {
            // Consider certificate valid only when explicitly valid and not expired/notYetValid
            return this.valid && !this.expired && !this.notYetValid;
        }
        private String subject;
        private String issuer;
        private LocalDateTime notBefore;
        private LocalDateTime notAfter;
        private boolean expired;
        private boolean notYetValid;
        private String signatureAlgorithm;
        private String thumbprint;
        private List<String> validationErrors;
    }

    /**
     * Inner class representing endpoint status.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EndpointStatus {
        private String url;
        private boolean reachable;
        private Integer responseCode;
        private Long responseTimeMs;
        private String errorMessage;
    }

    /**
     * Inner class representing validated configuration.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ValidatedConfiguration {
        private String clientId;
        private String idpUrl;
        private String tokenEndpoint;
        private String userInfoEndpoint;
        private String authorizationEndpoint;
        private String jwksUri;
        private String issuer;
        private List<String> supportedScopes;
        private List<String> supportedResponseTypes;
        private List<String> supportedGrantTypes;
        private Map<String, Object> additionalProperties;
    }

    /**
     * Creates a successful validation response.
     *
     * @param provider the provider that was validated
     * @param message the success message
     * @return a successful validation response
     */
    public static SsoValidationResponse success(String provider, String message) {
        return SsoValidationResponse.builder()
                .provider(provider)
                .message(message)
                .validatedAt(LocalDateTime.now())
                .build();
    }

    /**
     * Creates a failed validation response.
     *
     * @param provider the provider that was validated
     * @param message the failure message
     * @param errors the list of validation errors
     * @return a failed validation response
     */
    public static SsoValidationResponse failed(String provider, String message, List<ValidationError> errors) {
        return SsoValidationResponse.builder()
            .provider(provider)
            .message(message)
            .errors(errors != null ? errors : new ArrayList<>())
            .valid(Boolean.FALSE)
            .validatedAt(LocalDateTime.now())
            .build();
    }

    /**
     * Adds a validation error to the response.
     *
     * @param field the field with the error
     * @param errorCode the error code
     * @param message the error message
     */
    public void addError(String field, String errorCode, String message) {
        if (this.errors == null) {
            this.errors = new ArrayList<>();
        }
        this.errors.add(ValidationError.builder()
                .field(field)
                .errorCode(errorCode)
                .message(message)
                .severity("HIGH")
                .build());
    }

    /**
     * Adds a validation warning to the response.
     *
     * @param field the field with the warning
     * @param warningCode the warning code
     * @param message the warning message
     * @param recommendation the recommendation to fix the warning
     */
    public void addWarning(String field, String warningCode, String message, String recommendation) {
        if (this.warnings == null) {
            this.warnings = new ArrayList<>();
        }
        this.warnings.add(ValidationWarning.builder()
                .field(field)
                .warningCode(warningCode)
                .message(message)
                .recommendation(recommendation)
                .build());
        // Warnings do not change validity but we keep the pattern of using a local variable
        // to avoid accidental concurrent-visible mutations while performing multiple checks.
        // preserve existing validity flag
    }

    /**
     * Adds a validation check result.
     *
     * @param checkName the name of the check
     * @param passed whether the check passed
     * @param message the check message
     */
    public void addValidationCheck(String checkName, boolean passed, String message) {
        // Validation checks are informational; they should not directly change the overall
        // 'valid' flag. The flag is modified explicitly via addError when a critical issue is
        // discovered. Keep the checks list mutation isolated.
        if (this.validationChecks == null) {
            this.validationChecks = new ArrayList<>();
        }
        this.validationChecks.add(ValidationCheck.builder()
                .checkName(checkName)
                .passed(passed)
                .message(message)
                .build());
    }
}
