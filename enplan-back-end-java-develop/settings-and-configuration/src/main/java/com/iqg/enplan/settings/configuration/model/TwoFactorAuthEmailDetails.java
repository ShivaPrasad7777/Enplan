package com.iqg.enplan.settings.configuration.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "two_factor_auth_email_details")
public class TwoFactorAuthEmailDetails {
    @Id
    private Long configId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "config_id")
    @JsonBackReference
    private TwoFactorAuthConfig twoFactorAuthConfig;
    
    @Column(name = "email_subject")
    private String emailSubject;
    
    @Column(name = "email_body")
    private String emailBody;

    // getters and setters
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TwoFactorAuthEmailDetails)) return false;
        TwoFactorAuthEmailDetails that = (TwoFactorAuthEmailDetails) o;
        if (!that.canEqual(this)) return false;
        return Objects.equals(configId, that.configId)
            && Objects.equals(emailSubject, that.emailSubject)
            && Objects.equals(emailBody, that.emailBody)
            && Objects.equals(twoFactorAuthConfig, that.twoFactorAuthConfig);
    }

    @Override
    public int hashCode() {
        return Objects.hash(configId, emailSubject, emailBody, twoFactorAuthConfig);
    }

    public boolean canEqual(Object other) {
        return other instanceof TwoFactorAuthEmailDetails;
    }

}
