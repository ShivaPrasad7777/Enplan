package com.iqg.enplan.entitysetup.controller;

import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Simple GraphQL controller with basic queries and mutations
 * to verify GraphQL is working correctly.
 */
@Controller
public class SimpleGraphQLController {
    
    private static final Logger log = LoggerFactory.getLogger(SimpleGraphQLController.class);
    
    /**
     * Simple health check query to verify GraphQL is working.
     *
     * @return A greeting message
     */
    @QueryMapping
    public String hello() {
        log.info("GraphQL Query: hello()");
        return "Hello from GraphQL in Entity Setup service!";
    }
    
    /**
     * Query that takes an argument and returns a personalized greeting.
     *
     * @param name The name to include in the greeting
     * @return A personalized greeting
     */
    @QueryMapping
    public String greeting(@Argument String name) {
        if (name == null || name.isBlank()) {
            log.warn("GraphQL Query: greeting() called with null or blank name");
            name = "World";
        } else {
            log.info("GraphQL Query: greeting(name={})", name);
        }
        
        return "Hello, " + name + "! Welcome to Entity Setup GraphQL API.";
    }
    
    /**
     * Simple mutation that echoes back the input message.
     *
     * @param message The message to echo
     * @return The same message
     */
    @MutationMapping
    public String echo(@Argument String message) {
        if (message == null || message.isBlank()) {
            log.warn("GraphQL Mutation: echo() called with null or blank message");
            return "Echo: No message provided";
        }
        
        log.info("GraphQL Mutation: echo(message={})", message);
        return "Echo: " + message;
    }
}
