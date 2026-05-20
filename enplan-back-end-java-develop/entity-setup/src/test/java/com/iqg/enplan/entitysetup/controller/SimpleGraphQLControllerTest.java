package com.iqg.enplan.entitysetup.controller;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

/**
 * Simple unit test for the GraphQL controller
 */
@ExtendWith(MockitoExtension.class)
class SimpleGraphQLControllerTest {

    @InjectMocks
    private SimpleGraphQLController controller;

    @Test
    void hello_ShouldReturnGreeting() {
        String result = controller.hello();
        assertEquals("Hello from GraphQL in Entity Setup service!", result);
    }

    @Test
    void greeting_WithName_ShouldReturnPersonalizedGreeting() {
        String result = controller.greeting("Tester");
        assertEquals("Hello, Tester! Welcome to Entity Setup GraphQL API.", result);
    }

    @Test
    void greeting_WithNullName_ShouldUseDefaultName() {
        String result = controller.greeting(null);
        assertEquals("Hello, World! Welcome to Entity Setup GraphQL API.", result);
    }

    @Test
    void greeting_WithBlankName_ShouldUseDefaultName() {
        String result = controller.greeting("   ");
        assertEquals("Hello, World! Welcome to Entity Setup GraphQL API.", result);
    }

    @Test
    void echo_ShouldReturnMessage() {
        String result = controller.echo("Testing GraphQL!");
        assertEquals("Echo: Testing GraphQL!", result);
    }

    @Test
    void echo_WithNullMessage_ShouldReturnDefaultMessage() {
        String result = controller.echo(null);
        assertEquals("Echo: No message provided", result);
    }

    @Test
    void echo_WithBlankMessage_ShouldReturnDefaultMessage() {
        String result = controller.echo("   ");
        assertEquals("Echo: No message provided", result);
    }
}
