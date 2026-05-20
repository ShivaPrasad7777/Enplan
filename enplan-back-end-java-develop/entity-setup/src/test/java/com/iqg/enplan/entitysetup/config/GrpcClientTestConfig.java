package com.iqg.enplan.entitysetup.config;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

import com.iqg.enplan.entitysetup.grpc.GreeterGrpc;
import org.mockito.Mockito;

/**
 * Test configuration for gRPC clients in unit tests.
 * Provides mock implementations of gRPC stubs.
 */
@TestConfiguration
public class GrpcClientTestConfig {

    /**
     * Creates a mock GreeterBlockingStub for testing.
     *
     * @return Mock GreeterBlockingStub
     */
    @Bean
    @Primary
    public GreeterGrpc.GreeterBlockingStub greeterBlockingStub() {
        return Mockito.mock(GreeterGrpc.GreeterBlockingStub.class);
    }
}
