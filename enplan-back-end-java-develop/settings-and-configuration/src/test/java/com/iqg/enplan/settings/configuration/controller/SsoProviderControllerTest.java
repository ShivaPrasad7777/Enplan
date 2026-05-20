package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.model.SsoProvider;
import com.iqg.enplan.settings.configuration.repository.SsoProviderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SsoProviderControllerTest {

    @Mock
    private SsoProviderRepository ssoProviderRepository;

    @InjectMocks
    private SsoProviderController controller;

    private SsoProvider sampleProvider;

    @BeforeEach
    void setUp() {
        sampleProvider = new SsoProvider();
        sampleProvider.setProviderId(1L);
        sampleProvider.setName("microsoft");
    }

    @Test
    @DisplayName("Test getAllProviders - Success")
    void getAllProviders_Success() {
        // Arrange
        List<SsoProvider> providers = Arrays.asList(sampleProvider);
        when(ssoProviderRepository.findAll()).thenReturn(providers);

        // Act
        List<SsoProvider> result = controller.getAllProviders();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(ssoProviderRepository).findAll();
    }

    @Test
    @DisplayName("Test getAllProviders - Empty List")
    void getAllProviders_EmptyList() {
        // Arrange
        when(ssoProviderRepository.findAll()).thenReturn(Collections.emptyList());

        // Act
        List<SsoProvider> result = controller.getAllProviders();

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
        verify(ssoProviderRepository).findAll();
    }

    @Test
    @DisplayName("Test getAllProviders - Multiple Providers")
    void getAllProviders_MultipleProviders() {
        // Arrange
        SsoProvider provider2 = new SsoProvider();
        provider2.setProviderId(2L);
        provider2.setName("google");
        
        List<SsoProvider> providers = Arrays.asList(sampleProvider, provider2);
        when(ssoProviderRepository.findAll()).thenReturn(providers);

        // Act
        List<SsoProvider> result = controller.getAllProviders();

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("microsoft", result.get(0).getName());
        assertEquals("google", result.get(1).getName());
        verify(ssoProviderRepository).findAll();
    }

    @Test
    @DisplayName("Test getAllProviders - Repository Exception")
    void getAllProviders_RepositoryException() {
        // Arrange
        when(ssoProviderRepository.findAll()).thenThrow(new RuntimeException("Database error"));

        // Act & Assert
        assertThrows(RuntimeException.class, () -> controller.getAllProviders());
        verify(ssoProviderRepository).findAll();
    }

}

