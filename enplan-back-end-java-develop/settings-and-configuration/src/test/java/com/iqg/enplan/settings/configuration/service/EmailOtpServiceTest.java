package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.model.EmailOtp;
import com.iqg.enplan.settings.configuration.repository.EmailOtpRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmailOtpServiceTest {

    @Mock
    private EmailOtpRepository repository;

    @InjectMocks
    private EmailOtpService service;

    @BeforeEach
    void setUp() {
    }

    @Test
    @DisplayName("saveOtp should create and persist EmailOtp")
    void saveOtp_persistsEntity() {
        when(repository.save(any(EmailOtp.class))).thenAnswer(i -> i.getArgument(0));

        EmailOtp saved = service.saveOtp("user@example.com", "123456", 60);

        assertNotNull(saved);
        assertEquals("user@example.com", saved.getEmail());
        assertEquals("123456", saved.getOtp());
        assertNotNull(saved.getCreatedAt());
        assertNotNull(saved.getExpiresAt());
        assertTrue(saved.getExpiresAt().isAfter(saved.getCreatedAt()));
        verify(repository).save(any(EmailOtp.class));
    }

    @Test
    @DisplayName("validateOtp returns false when no record")
    void validateOtp_noRecord() {
        when(repository.findTopByEmailOrderByCreatedAtDesc("noone@example.com")).thenReturn(Optional.empty());

        boolean ok = service.validateOtp("noone@example.com", "000000");

        assertFalse(ok);
        verify(repository).findTopByEmailOrderByCreatedAtDesc("noone@example.com");
    }

    @Test
    @DisplayName("validateOtp deletes and returns false when expired")
    void validateOtp_expired() {
        EmailOtp e = new EmailOtp("a@b.com", "111111", LocalDateTime.now().minusMinutes(10), LocalDateTime.now().minusMinutes(5));
        when(repository.findTopByEmailOrderByCreatedAtDesc("a@b.com")).thenReturn(Optional.of(e));

        boolean ok = service.validateOtp("a@b.com", "111111");

        assertFalse(ok);
        verify(repository).delete(e);
    }

    @Test
    @DisplayName("validateOtp returns true and deletes when matches")
    void validateOtp_matchAndDelete() {
        EmailOtp e = new EmailOtp("c@d.com", "222222", LocalDateTime.now(), LocalDateTime.now().plusMinutes(5));
        when(repository.findTopByEmailOrderByCreatedAtDesc("c@d.com")).thenReturn(Optional.of(e));

        boolean ok = service.validateOtp("c@d.com", "222222");

        assertTrue(ok);
        verify(repository).delete(e);
    }

    @Test
    @DisplayName("validateOtp returns false when otp mismatch")
    void validateOtp_mismatch() {
        EmailOtp e = new EmailOtp("x@y.com", "333333", LocalDateTime.now(), LocalDateTime.now().plusMinutes(5));
        when(repository.findTopByEmailOrderByCreatedAtDesc("x@y.com")).thenReturn(Optional.of(e));

        boolean ok = service.validateOtp("x@y.com", "000000");

        assertFalse(ok);
        verify(repository, never()).delete(any());
    }
}
