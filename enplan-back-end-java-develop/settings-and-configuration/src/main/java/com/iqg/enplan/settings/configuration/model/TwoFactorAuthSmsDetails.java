package com.iqg.enplan.settings.configuration.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "two_factor_auth_sms_details")
public class TwoFactorAuthSmsDetails {
    @Id
    private Long configId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "config_id")
    @JsonBackReference
    private TwoFactorAuthConfig twoFactorAuthConfig;

    @Column(name = "sms_gateway", nullable = false)
    private String smsGateway;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TwoFactorAuthSmsDetails)) return false;
        TwoFactorAuthSmsDetails that = (TwoFactorAuthSmsDetails) o;
        if (!that.canEqual(this)) return false;
        return Objects.equals(configId, that.configId)
            && Objects.equals(smsGateway, that.smsGateway)
            && Objects.equals(twoFactorAuthConfig, that.twoFactorAuthConfig);
    }

    @Override
    public int hashCode() {
        return Objects.hash(configId, smsGateway, twoFactorAuthConfig);
    }

    public boolean canEqual(Object other) {
        return other instanceof TwoFactorAuthSmsDetails;
    }

}
