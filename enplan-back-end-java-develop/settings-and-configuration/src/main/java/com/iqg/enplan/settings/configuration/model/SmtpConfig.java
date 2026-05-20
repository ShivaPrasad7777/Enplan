package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;

/**
 * SMTP Configuration for Email Notifications
 * Supports Gmail and Outlook SMTP servers
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@Entity
@Table(name = "smtp_config")
public class SmtpConfig extends BaseActiveEntityWithId {
    
    @Column(nullable = false, length = 50)
    private String provider; // Gmail, Outlook
    
    @Column(nullable = false, length = 255)
    private String smtpServer;
    
    @Column(nullable = false)
    private Integer port;
    
    @Column(nullable = false, length = 20)
    private String encryption; // None, SSL/TLS, STARTTLS
    
    @Column(nullable = false, length = 255)
    private String username;
    
    @Column(nullable = false, length = 500)
    private String password;
    
    @Column(nullable = false, length = 255)
    private String fromEmail;

    @Column(columnDefinition = "text")
    private String body; // JSON templates for email subjects and bodies

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        SmtpConfig that = (SmtpConfig) o;
        return Objects.equals(getId(), that.getId());
    }

    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }
}

