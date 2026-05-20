package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.model.EmailOtp;
import com.iqg.enplan.settings.configuration.repository.EmailOtpRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class EmailOtpService {

    private final EmailOtpRepository repository;

    public EmailOtpService(EmailOtpRepository repository) {
        this.repository = repository;
    }

    public EmailOtp saveOtp(String email, String otp, int ttlSeconds) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusSeconds(ttlSeconds);
        EmailOtp entity = new EmailOtp(email, otp, now, expiresAt);
        return repository.save(entity);
    }

    public boolean validateOtp(String email, String otp) {
        Optional<EmailOtp> opt = repository.findTopByEmailOrderByCreatedAtDesc(email);
        if (opt.isEmpty()) return false;
        EmailOtp e = opt.get();
        LocalDateTime now = LocalDateTime.now();
        if (e.getExpiresAt() != null && e.getExpiresAt().isBefore(now)) {
            repository.delete(e);
            return false;
        }
        boolean match = e.getOtp().equals(otp);
        if (match) {
            repository.delete(e);
        }
        return match;
    }

    public void deleteOtpsByEmail(String email) {
        repository.deleteByEmail(email);
    }
}
