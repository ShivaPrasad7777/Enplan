package com.iqg.enplan.entitysetup.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Bean;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import io.grpc.ManagedChannel;
import io.grpc.inprocess.InProcessChannelBuilder;
import com.iqg.enplan.entitysetup.grpc.GreeterGrpc;
import com.iqg.enplan.entitysetup.exception.GrpcConfigurationException;

/**
 * Configuration to enable gRPC components
 * This configuration allows both client and server to run in the same application
 */
@Configuration
public class GrpcConfig {
    
    private static final Logger logger = LoggerFactory.getLogger(GrpcConfig.class);
    
    /**
     * Creates an in-process gRPC channel for local communication
     */
    @Bean
    public ManagedChannel managedChannel() {
        logger.info("Initializing gRPC managed channel");
        
        try {
            ManagedChannel channel = InProcessChannelBuilder.forName("greeter-service")
                    .usePlaintext()
                    .build();
            
            logger.info("gRPC managed channel initialized successfully");
            return channel;
        } catch (Exception e) {
            String errorMessage = String.format("Failed to initialize gRPC managed channel for service 'greeter-service'. Error: %s", e.getMessage());
            throw new GrpcConfigurationException(errorMessage, e);
        }
    }
    
    /**
     * Creates the gRPC client stub using the in-process channel
     */
    @Bean
    public GreeterGrpc.GreeterBlockingStub greeterBlockingStub(ManagedChannel managedChannel) {
        if (managedChannel == null) {
            throw new IllegalArgumentException("ManagedChannel cannot be null");
        }
        
        logger.info("Creating gRPC blocking stub with channel: {}", managedChannel.getClass().getSimpleName());
        
        try {
            GreeterGrpc.GreeterBlockingStub stub = GreeterGrpc.newBlockingStub(managedChannel);
            logger.info("gRPC blocking stub created successfully");
            return stub;
        } catch (Exception e) {
            String errorMessage = String.format("Failed to create gRPC blocking stub with channel type '%s'. Error: %s", 
                managedChannel.getClass().getSimpleName(), e.getMessage());
            throw new GrpcConfigurationException(errorMessage, e);
        }
    }
}
