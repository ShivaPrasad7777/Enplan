package com.iqg.enplan.entitysetup.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import io.grpc.inprocess.InProcessServerBuilder;
import io.grpc.Server;
import com.iqg.enplan.entitysetup.service.grpc.GreeterServiceImpl;

import java.io.IOException;

/**
 * Configuration for starting the gRPC server
 */
@Configuration
public class GrpcServerConfig {
    
    private static final Logger logger = LoggerFactory.getLogger(GrpcServerConfig.class);
    
    /**
     * Create and start a gRPC server in the in-process mode
     */
    @Bean(initMethod = "start", destroyMethod = "shutdown")
    public Server grpcServer(GreeterServiceImpl greeterService) throws IOException {
        if (greeterService == null) {
            throw new IllegalArgumentException("GreeterService cannot be null");
        }
        
        logger.info("Initializing gRPC server with service: {}", greeterService.getClass().getSimpleName());
        
        try {
            Server server = InProcessServerBuilder
                    .forName("greeter-service")
                    .directExecutor()
                    .addService(greeterService)
                    .build();
            
            logger.info("gRPC server initialized successfully");
            return server;
        } catch (Exception e) {
            String errorMessage = String.format("Failed to initialize gRPC server for service '%s'. Error: %s", 
                greeterService.getClass().getSimpleName(), e.getMessage());
            throw new IOException(errorMessage, e);
        }
    }
}
