package com.iqg.enplan.entitysetup.service.grpc;

import com.iqg.enplan.entitysetup.grpc.GreeterGrpc;
import com.iqg.enplan.entitysetup.grpc.HelloReply;
import com.iqg.enplan.entitysetup.grpc.HelloReplyWithDetails;
import com.iqg.enplan.entitysetup.grpc.HelloRequest;
import com.iqg.enplan.entitysetup.grpc.HelloRequestWithDetails;

import net.devh.boot.grpc.server.service.GrpcService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import io.grpc.stub.StreamObserver;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * Implementation of the Greeter gRPC service.
 */
@GrpcService
public class GreeterServiceImpl extends GreeterGrpc.GreeterImplBase {
    
    private static final Logger logger = LoggerFactory.getLogger(GreeterServiceImpl.class);
    private static final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * Simple greeting method that returns a hello message.
     *
     * @param request The HelloRequest containing the name
     * @param responseObserver The StreamObserver for sending the response
     */
    @Override
    public void sayHello(HelloRequest request, StreamObserver<HelloReply> responseObserver) {
        if (request == null) {
            logger.error("gRPC sayHello called with null request");
            responseObserver.onError(new IllegalArgumentException("Request cannot be null"));
            return;
        }
        
        if (responseObserver == null) {
            logger.error("gRPC sayHello called with null responseObserver");
            return;
        }
        
        try {
            String name = request.getName();
            logger.info("gRPC sayHello called with name: {}", name);
            
            String greeting = (name == null || name.isEmpty()) 
                ? "Hello World!" 
                : "Hello, " + name + "!";
                
            HelloReply reply = HelloReply.newBuilder()
                .setMessage(greeting)
                .build();
                
            logger.info("Sending gRPC response: {}", greeting);
            responseObserver.onNext(reply);
            responseObserver.onCompleted();
        } catch (Exception e) {
            logger.error("Error in gRPC sayHello method", e);
            responseObserver.onError(e);
        }
    }

    /**
     * Advanced greeting method that includes additional details in response.
     *
     * @param request The HelloRequestWithDetails containing name, department and id
     * @param responseObserver The StreamObserver for sending the response
     */
    @Override
    public void sayHelloWithDetails(HelloRequestWithDetails request, StreamObserver<HelloReplyWithDetails> responseObserver) {
        if (request == null) {
            logger.error("gRPC sayHelloWithDetails called with null request");
            responseObserver.onError(new IllegalArgumentException("Request cannot be null"));
            return;
        }
        
        if (responseObserver == null) {
            logger.error("gRPC sayHelloWithDetails called with null responseObserver");
            return;
        }
        
        try {
            String name = request.getName();
            String department = request.getDepartment();
            int id = request.getId();
            
            logger.info("gRPC sayHelloWithDetails called with name: {}, department: {}, id: {}", 
                name, department, id);
            
            String greeting = buildDetailedGreeting(name, department, id);
                
            HelloReplyWithDetails reply = HelloReplyWithDetails.newBuilder()
                .setMessage(greeting)
                .setGreetingTime(LocalDateTime.now().format(formatter))
                .setRequestId(UUID.randomUUID().toString())
                .build();
                
            logger.info("Sending gRPC detailed response with requestId: {}", reply.getRequestId());
            responseObserver.onNext(reply);
            responseObserver.onCompleted();
        } catch (Exception e) {
            logger.error("Error in gRPC sayHelloWithDetails method", e);
            responseObserver.onError(e);
        }
    }
    
    /**
     * Builds a detailed greeting message based on the provided parameters.
     *
     * @param name The name of the person
     * @param department The department they belong to
     * @param id Their user ID
     * @return A formatted greeting message
     */
    private String buildDetailedGreeting(String name, String department, int id) {
        if ((name == null || name.isEmpty()) && (department == null || department.isEmpty()) && id == 0) {
            return "Hello!";
        } else if ((name != null && !name.isEmpty()) && (department == null || department.isEmpty()) && id == 0) {
            return "Hello, " + name + "!";
        } else {
            return String.format(
                "Hello, %s! Welcome from the %s department. Your user ID is: %d.", 
                name != null ? name : "Unknown", 
                department != null ? department : "Unknown", 
                id);
        }
    }
}
