package com.iqg.enplan.settings.configuration.repository;

import com.iqg.enplan.settings.configuration.model.SsoConfig;
import com.iqg.enplan.settings.configuration.model.SsoProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
@TestPropertySource(properties = {
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.jpa.show-sql=false",
    "spring.jpa.properties.hibernate.hbm2ddl.auto=create-drop",
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect"
})
class SsoConfigRepositoryTest {

    @Autowired
    private SsoConfigRepository repository;
    
    @Autowired
    private TestEntityManager entityManager;

    @Test
    @DisplayName("Repository loads and is not null")
    void testRepositoryLoads() {
        assertNotNull(repository);
    }

    // Add more tests if you have test data for SsoConfig/SsoProvider
    // Example:
    // @Test
    // void testFindFirstByProviderName() {
    //     // Insert test SsoConfig and SsoProvider entities, then call repository.findFirstByProviderName()
    // }
        @Test
        @DisplayName("findFirstByProviderName returns most recent config")
        void testFindFirstByProviderName() {
            SsoProvider provider = new SsoProvider();
            provider.setName("google");
            entityManager.persist(provider);

            SsoConfig configOld = new SsoConfig();
            configOld.setProviderId(provider.getProviderId());
            configOld.setIdpUrl("url-old");
            configOld.setAuthProtocol("oauth2");
            configOld.setClientId("old");
            configOld.setUpdatedAt(LocalDateTime.of(2023, 1, 1, 0, 0, 0));
            entityManager.persist(configOld);

            SsoConfig configNew = new SsoConfig();
            configNew.setProviderId(provider.getProviderId());
            configNew.setIdpUrl("url-new");
            configNew.setAuthProtocol("oauth2");
            configNew.setClientId("new");
            configNew.setUpdatedAt(LocalDateTime.of(2024, 1, 1, 0, 0, 0));
            entityManager.persist(configNew);

            entityManager.flush();

            Optional<SsoConfig> result = repository.findFirstByProviderName("google");
            assertTrue(result.isPresent());
            assertEquals("new", result.get().getClientId());
        }

        @Test
        @DisplayName("findFirstByProviderName returns empty if not found")
        void testFindFirstByProviderNameNotFound() {
            Optional<SsoConfig> result = repository.findFirstByProviderName("notfound");
            assertTrue(result.isEmpty());
        }

        @Test
        @DisplayName("findAllByProviderName returns all configs ordered")
        void testFindAllByProviderName() {
            SsoProvider provider = new SsoProvider();
            provider.setName("microsoft");
            entityManager.persist(provider);

            SsoConfig config1 = new SsoConfig();
            config1.setProviderId(provider.getProviderId());
            config1.setIdpUrl("url1");
            config1.setAuthProtocol("saml2");
            config1.setClientId("c1");
            config1.setUpdatedAt(LocalDateTime.of(2022, 1, 1, 0, 0, 0));
            entityManager.persist(config1);

            SsoConfig config2 = new SsoConfig();
            config2.setProviderId(provider.getProviderId());
            config2.setIdpUrl("url2");
            config2.setAuthProtocol("saml2");
            config2.setClientId("c2");
            config2.setUpdatedAt(LocalDateTime.of(2023, 1, 1, 0, 0, 0));
            entityManager.persist(config2);

            entityManager.flush();

            List<SsoConfig> results = repository.findAllByProviderName("microsoft");
            assertEquals(2, results.size());
            assertEquals("c2", results.get(0).getClientId());
            assertEquals("c1", results.get(1).getClientId());
        }

        @Test
        @DisplayName("findAllByProviderName returns empty list if not found")
        void testFindAllByProviderNameNotFound() {
            List<SsoConfig> results = repository.findAllByProviderName("notfound");
            assertTrue(results.isEmpty());
        }

        @Test
        @DisplayName("findFirstByProviderNameAndAuthProtocol returns correct config")
        void testFindFirstByProviderNameAndAuthProtocol() {
            SsoProvider provider = new SsoProvider();
            provider.setName("okta");
            entityManager.persist(provider);

            SsoConfig config = new SsoConfig();
            config.setProviderId(provider.getProviderId());
            config.setIdpUrl("url");
            config.setAuthProtocol("oidc");
            config.setClientId("oidc-client");
            config.setUpdatedAt(LocalDateTime.of(2024, 1, 1, 0, 0, 0));
            entityManager.persist(config);

            entityManager.flush();

            Optional<SsoConfig> result = repository.findFirstByProviderNameAndAuthProtocol("okta", "oidc");
            assertTrue(result.isPresent());
            assertEquals("oidc-client", result.get().getClientId());
        }

        @Test
        @DisplayName("findFirstByProviderNameAndAuthProtocol returns empty if not found")
        void testFindFirstByProviderNameAndAuthProtocolNotFound() {
            Optional<SsoConfig> result = repository.findFirstByProviderNameAndAuthProtocol("notfound", "none");
            assertTrue(result.isEmpty());
        }

        @Test
        @DisplayName("findByProviderNameAndAuthProtocol (default) delegates correctly")
        void testFindByProviderNameAndAuthProtocolDefault() {
            SsoProvider provider = new SsoProvider();
            provider.setName("custom");
            entityManager.persist(provider);

            SsoConfig config = new SsoConfig();
            config.setProviderId(provider.getProviderId());
            config.setIdpUrl("url");
            config.setAuthProtocol("customauth");
            config.setClientId("custom-client");
            config.setUpdatedAt(LocalDateTime.of(2024, 1, 1, 0, 0, 0));
            entityManager.persist(config);

            entityManager.flush();

            Optional<SsoConfig> result = repository.findByProviderNameAndAuthProtocol("custom", "customauth");
            assertTrue(result.isPresent());
            assertEquals("custom-client", result.get().getClientId());
        }

        @Test
        @DisplayName("findByProviderNameAndAuthProtocol returns empty if not found (default)")
        void testFindByProviderNameAndAuthProtocolDefaultNotFound() {
            Optional<SsoConfig> result = repository.findByProviderNameAndAuthProtocol("notfound", "none");
            assertTrue(result.isEmpty());
        }
}
