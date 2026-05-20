package com.iqg.enplan.settings.configuration.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "two_factor_auth_authenticator_details")
public class TwoFactorAuthAuthenticatorDetails {
    @Id
    private Long configId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "config_id")
    @JsonBackReference
    private TwoFactorAuthConfig twoFactorAuthConfig;

    @Column(name = "authenticator_type", nullable = false)
    private String authenticatorType;

    @Column(name = "time_sync_tolerance")
    private Integer timeSyncTolerance;

    @Column(name = "minimum_digits_required")
    private String minimumDigitsRequired;


    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TwoFactorAuthAuthenticatorDetails)) return false;
        TwoFactorAuthAuthenticatorDetails that = (TwoFactorAuthAuthenticatorDetails) o;
        if (!that.canEqual(this)) return false;
        return Objects.equals(configId, that.configId)
            && Objects.equals(authenticatorType, that.authenticatorType)
            && Objects.equals(timeSyncTolerance, that.timeSyncTolerance)
            && Objects.equals(minimumDigitsRequired, that.minimumDigitsRequired)
            && Objects.equals(twoFactorAuthConfig, that.twoFactorAuthConfig);
    }

    @Override
    public int hashCode() {
        return Objects.hash(configId, authenticatorType, timeSyncTolerance, minimumDigitsRequired, twoFactorAuthConfig);
    }

    public boolean canEqual(Object other) {
        return other instanceof TwoFactorAuthAuthenticatorDetails;
    }

}

