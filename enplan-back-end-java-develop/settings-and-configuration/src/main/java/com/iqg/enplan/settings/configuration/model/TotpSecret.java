package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "totp_secret", indexes = {
    @Index(name = "idx_user_id", columnList = "user_id"),
    @Index(name = "idx_user_email", columnList = "user_email")
})
public class TotpSecret extends BaseAuditEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private String userId;

    @Column(name = "user_email", nullable = false)
    private String userEmail;

    @Column(name = "secret", nullable = false, length = 500)
    private String secret; // Base32 encoded secret

    @Column(name = "is_enabled", nullable = false)
    private Boolean isEnabled = true;

    // Audit fields (createdAt, updatedAt) and lifecycle callbacks are
    // provided by BaseAuditEntity to avoid duplication.

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        TotpSecret that = (TotpSecret) o;
        // If both entities have an id, compare by id (database identity)
        if (this.getId() != null && that.getId() != null) {
            return this.getId().equals(that.getId());
        }
        // Fall back to business key comparison for transient instances
        return java.util.Objects.equals(userId, that.userId)
                && java.util.Objects.equals(userEmail, that.userEmail)
                && java.util.Objects.equals(secret, that.secret)
                && java.util.Objects.equals(isEnabled, that.isEnabled);
    }

    @Override
    public int hashCode() {
        // If id is set, use it for hashCode to be consistent with equals
        if (this.getId() != null) {
            return this.getId().hashCode();
        }
        return java.util.Objects.hash(userId, userEmail, secret, isEnabled);
    }
}

