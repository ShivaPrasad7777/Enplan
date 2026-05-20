package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
@Entity
@Table(name = "otp_verification", indexes = {
    @Index(name = "idx_phone_otp", columnList = "phone_number,otp_code"),
    @Index(name = "idx_phone_created", columnList = "phone_number,created_at"),
    @Index(name = "idx_email_otp", columnList = "email_address,otp_code"),
    @Index(name = "idx_email_created", columnList = "email_address,created_at")
})
public class OtpVerification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "phone_number")
    private String phoneNumber; // Nullable - used for SMS OTP

    @Column(name = "email_address")
    private String emailAddress; // Nullable - used for Email OTP

    @Column(name = "otp_code", nullable = false)
    private String otpCode;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "retry_count", nullable = false)
    private Integer retryCount = 0;

    @Column(name = "max_retries", nullable = false)
    private Integer maxRetries;

    @Column(name = "is_verified", nullable = false)
    private Boolean isVerified = false;

    @Column(name = "is_expired", nullable = false)
    private Boolean isExpired = false;

    @Column(name = "session_id")
    private String sessionId; // Optional: for tracking login sessions

    @Column(name = "state_id")
    private String stateId; // MojoAuth state_id for OTP verification
}

