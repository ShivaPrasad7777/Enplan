package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.dto.TwoFactorAuthConfigDto;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthAuthenticatorDetails;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthConfig;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthEmailDetails;
import com.iqg.enplan.settings.configuration.model.TwoFactorAuthSmsDetails;
import com.iqg.enplan.settings.configuration.repository.TwoFactorAuthConfigRepository;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class TwoFactorAuthConfigService {

    private final TwoFactorAuthConfigRepository configRepo;

    public TwoFactorAuthConfig saveConfig(TwoFactorAuthConfig config) {
        return configRepo.save(config);
    }

    public Optional<TwoFactorAuthConfig> getConfig(Long id) {
        return configRepo.findById(id);
    }

    public void deleteConfig(Long id) {
        configRepo.deleteById(id);
    }

    public List<TwoFactorAuthConfig> getAllConfigs() {
        return configRepo.findAll();
    }

    @Transactional
    public TwoFactorAuthConfig updateConfig(Long id, TwoFactorAuthConfigDto dto) {
        Optional<TwoFactorAuthConfig> existingOpt = configRepo.findById(id);
        if (existingOpt.isEmpty()) {
            throw new IllegalArgumentException("Config not found");
        }
        TwoFactorAuthConfig existing = existingOpt.get();

        existing.setAuthenticationMethod(dto.getAuthenticationMethod());
        
        // retryLimit and otpExpiryTime removed from model; these values are
        // handled by OTP services using defaults or separate configuration.

        // Update nested entities properly
        if ("SMS".equalsIgnoreCase(dto.getAuthenticationMethod())) {
            TwoFactorAuthSmsDetails smsDetails = existing.getSmsDetails();
            if (smsDetails == null) {
                smsDetails = new TwoFactorAuthSmsDetails();
                smsDetails.setTwoFactorAuthConfig(existing);
            }
            smsDetails.setSmsGateway(dto.getSmsDetails().getSmsGateway());
            existing.setSmsDetails(smsDetails);

            // Clear other nested details
            existing.setEmailDetails(null);
            existing.setAuthenticatorDetails(null);

        } else if ("Email".equalsIgnoreCase(dto.getAuthenticationMethod())) {
            TwoFactorAuthEmailDetails emailDetails = existing.getEmailDetails();
            if (emailDetails == null) {
                emailDetails = new TwoFactorAuthEmailDetails();
                emailDetails.setTwoFactorAuthConfig(existing);
            }
            emailDetails.setEmailSubject(dto.getEmailDetails().getEmailSubject());
            emailDetails.setEmailBody(dto.getEmailDetails().getEmailBody());
            existing.setEmailDetails(emailDetails);

            // Clear other nested details
            existing.setSmsDetails(null);
            existing.setAuthenticatorDetails(null);

        } else if ("Authenticator App".equalsIgnoreCase(dto.getAuthenticationMethod())) {
            TwoFactorAuthAuthenticatorDetails authDetails = existing.getAuthenticatorDetails();
            if (authDetails == null) {
                authDetails = new TwoFactorAuthAuthenticatorDetails();
                authDetails.setTwoFactorAuthConfig(existing);
            }
            authDetails.setAuthenticatorType(dto.getAuthenticatorDetails().getAuthenticatorType());
            
            // For Authenticator App (MFA), timeSyncTolerance and minimumDigitsRequired are not used
            // These fields are not applicable for Authenticator App authentication
            authDetails.setTimeSyncTolerance(null);
            authDetails.setMinimumDigitsRequired(null);
            log.debug("Authenticator App configured - timeSyncTolerance and minimumDigitsRequired are not used for MFA");
            
            existing.setAuthenticatorDetails(authDetails);

            // Clear other nested details
            existing.setSmsDetails(null);
            existing.setEmailDetails(null);
        }

        return configRepo.save(existing);
    }
}
