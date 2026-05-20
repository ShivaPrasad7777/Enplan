package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {
    Optional<OtpVerification> findByPhoneNumberAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(
            String phoneNumber, String otpCode);
    
    Optional<OtpVerification> findByEmailAddressAndOtpCodeAndIsVerifiedFalseAndIsExpiredFalse(
            String emailAddress, String otpCode);
    
    Optional<OtpVerification> findTopByPhoneNumberAndIsVerifiedFalseOrderByCreatedAtDesc(String phoneNumber);
    
    Optional<OtpVerification> findTopByEmailAddressAndIsVerifiedFalseOrderByCreatedAtDesc(String emailAddress);
    
    Optional<OtpVerification> findTopByPhoneNumberAndIsVerifiedFalseAndIsExpiredFalseOrderByCreatedAtDesc(String phoneNumber);
    
    Optional<OtpVerification> findTopByEmailAddressAndIsVerifiedFalseAndIsExpiredFalseOrderByCreatedAtDesc(String emailAddress);
    
    Optional<OtpVerification> findByEmailAddressAndStateIdAndIsVerifiedFalseAndIsExpiredFalse(
            String emailAddress, String stateId);
    
    @Modifying
    @Query("UPDATE OtpVerification o SET o.isExpired = true WHERE o.expiresAt < :now AND o.isVerified = false")
    int expireOldOtps(@Param("now") LocalDateTime now);
    
    @Modifying
    @Query("UPDATE OtpVerification o SET o.isVerified = true WHERE o.id = :id")
    int markAsVerified(@Param("id") Long id);
}

