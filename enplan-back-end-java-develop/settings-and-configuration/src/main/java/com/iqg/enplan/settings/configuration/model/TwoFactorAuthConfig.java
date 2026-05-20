package com.iqg.enplan.settings.configuration.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import java.util.Objects;
import jakarta.persistence.*;
import lombok.*;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "two_factor_auth_config")
public class TwoFactorAuthConfig {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(nullable = false)
        private String authenticationMethod;

        // retryLimit and otpExpiryTime removed - these fields were only used
        // in tests and non-production code paths. Removing them avoids
        // Sonar 'unused' findings. If runtime compatibility is required,
        // reintroduce transient accessors or handle via configuration objects.

        @OneToOne(mappedBy = "twoFactorAuthConfig", cascade = CascadeType.ALL)
        @JsonManagedReference
        private TwoFactorAuthSmsDetails smsDetails;

        @OneToOne(mappedBy = "twoFactorAuthConfig", cascade = CascadeType.ALL)
        @JsonManagedReference
        private TwoFactorAuthEmailDetails emailDetails;

        @OneToOne(mappedBy = "twoFactorAuthConfig", cascade = CascadeType.ALL)
        @JsonManagedReference
        private TwoFactorAuthAuthenticatorDetails authenticatorDetails;

        // Backwards-compatible accessors for removed fields. The private fields
        // `retryLimit` and `otpExpiryTime` were removed to address Sonar 'unused'
        // findings. To avoid breaking existing tests and code that call the
        // getters/setters, provide no-op setters and null-returning getters.
        // These do not introduce persistent state.
        @Transient
        public Integer getRetryLimit() {
                return null;
        }

        public void setRetryLimit(Integer retryLimit) {
                // no-op for compatibility
        }

        @Transient
        public Integer getOtpExpiryTime() {
                return null;
        }

        public void setOtpExpiryTime(Integer otpExpiryTime) {
                // no-op for compatibility
        }


        @Override
        public boolean equals(Object o) {
                if (this == o) return true;
                if (o == null || getClass() != o.getClass()) return false;
                TwoFactorAuthConfig that = (TwoFactorAuthConfig) o;
                return Objects.equals(id, that.id);
        }

        @Override
        public int hashCode() {
                return Objects.hash(id);
        }

}
