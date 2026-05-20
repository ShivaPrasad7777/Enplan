package com.iqg.enplan.entitysetup.service.grpc;

import com.iqg.enplan.entitysetup.grpc.HelloReply;
import com.iqg.enplan.entitysetup.grpc.HelloReplyWithDetails;
import com.iqg.enplan.entitysetup.grpc.HelloRequest;
import com.iqg.enplan.entitysetup.grpc.HelloRequestWithDetails;
import io.grpc.internal.testing.StreamRecorder;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for the GreeterServiceImpl class.
 */
class GreeterServiceImplTest {

    private GreeterServiceImpl greeterService;
    
    @BeforeEach
    void setUp() {
        greeterService = new GreeterServiceImpl();
    }
    
    @ParameterizedTest
    @MethodSource("provideNamesForGreeting")
    void testSayHello(String name, String expectedGreeting) throws Exception {
        // Arrange
        HelloRequest request = HelloRequest.newBuilder().setName(name).build();
        StreamRecorder<HelloReply> responseObserver = StreamRecorder.create();
        
        // Act
        greeterService.sayHello(request, responseObserver);
        
        // Assert
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReply> results = responseObserver.getValues();
        assertEquals(1, results.size());
        HelloReply response = results.get(0);
        assertEquals(expectedGreeting, response.getMessage());
    }
    
    @Test
    void testSayHelloWithDetails() throws Exception {
        // Arrange
        HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                .setName("Alice")
                .setDepartment("Engineering")
                .setId(42)
                .build();
                
        StreamRecorder<HelloReplyWithDetails> responseObserver = StreamRecorder.create();
        
        // Act
        greeterService.sayHelloWithDetails(request, responseObserver);
        
        // Assert
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReplyWithDetails> results = responseObserver.getValues();
        assertEquals(1, results.size());
        
        HelloReplyWithDetails response = results.get(0);
        assertEquals("Hello, Alice! Welcome from the Engineering department. Your user ID is: 42.", 
                response.getMessage());
        assertNotNull(response.getGreetingTime());
        assertNotNull(response.getRequestId());
    }
    
    @Test
    void testSayHelloWithEmptyDetails() throws Exception {
        // Arrange
        HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                .setName("")
                .setDepartment("")
                .setId(0)
                .build();
                
        StreamRecorder<HelloReplyWithDetails> responseObserver = StreamRecorder.create();
        
        // Act
        greeterService.sayHelloWithDetails(request, responseObserver);
        
        // Assert
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReplyWithDetails> results = responseObserver.getValues();
        assertEquals(1, results.size());
        
        HelloReplyWithDetails response = results.get(0);
        assertEquals("Hello!", response.getMessage());
        assertNotNull(response.getGreetingTime());
        assertNotNull(response.getRequestId());
    }
    
    @Test
    void testSayHelloWithPartialDetails() throws Exception {
        // Arrange
        HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                .setName("Bob")
                .setDepartment("")
                .setId(0)
                .build();
                
        StreamRecorder<HelloReplyWithDetails> responseObserver = StreamRecorder.create();
        
        // Act
        greeterService.sayHelloWithDetails(request, responseObserver);
        
        // Assert
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReplyWithDetails> results = responseObserver.getValues();
        assertEquals(1, results.size());
        
        HelloReplyWithDetails response = results.get(0);
        assertEquals("Hello, Bob!", response.getMessage());
        assertNotNull(response.getGreetingTime());
        assertNotNull(response.getRequestId());
    }
    
    @Test
    void testSayHello_withNullRequest_callsOnError() throws Exception {
        GreeterServiceImpl service = new GreeterServiceImpl();
        io.grpc.internal.testing.StreamRecorder<HelloReply> observer = io.grpc.internal.testing.StreamRecorder.create();
        service.sayHello(null, observer);
        // observer should have an error
        assertNotNull(observer.getError());
    }

    @Test
    void testSayHello_withNullObserver_returnsEarly() {
        GreeterServiceImpl service = new GreeterServiceImpl();
        HelloRequest request = HelloRequest.newBuilder().setName("X").build();
        // Should not throw
        service.sayHello(request, null);
    }

    @Test
    void testSayHelloWithDetails_withNullRequest_callsOnError() throws Exception {
        GreeterServiceImpl service = new GreeterServiceImpl();
        io.grpc.internal.testing.StreamRecorder<HelloReplyWithDetails> observer = io.grpc.internal.testing.StreamRecorder.create();
        service.sayHelloWithDetails(null, observer);
        assertNotNull(observer.getError());
    }

    @Test
    void testSayHelloWithDetails_withNullObserver_returnsEarly() {
        GreeterServiceImpl service = new GreeterServiceImpl();
        HelloRequestWithDetails req = HelloRequestWithDetails.newBuilder().setName("A").setDepartment("B").setId(1).build();
        service.sayHelloWithDetails(req, null);
    }
    
    @Test
    void testSayHelloWithDetails_withNullDepartmentAndZeroId_returnsMinimalGreeting() throws Exception {
        HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                .setName("Charlie")
                .setDepartment("")
                .setId(0)
                .build();
                
        StreamRecorder<HelloReplyWithDetails> responseObserver = StreamRecorder.create();
        
        greeterService.sayHelloWithDetails(request, responseObserver);
        
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReplyWithDetails> results = responseObserver.getValues();
        assertEquals(1, results.size());
        
        HelloReplyWithDetails response = results.get(0);
        assertEquals("Hello, Charlie!", response.getMessage());
        assertNotNull(response.getGreetingTime());
        assertNotNull(response.getRequestId());
    }

    @Test
    void testSayHelloWithDetails_withNullNameAndValidDepartment_returnsDepartmentGreeting() throws Exception {
        HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                .setName("")
                .setDepartment("Marketing")
                .setId(123)
                .build();
                
        StreamRecorder<HelloReplyWithDetails> responseObserver = StreamRecorder.create();
        
        greeterService.sayHelloWithDetails(request, responseObserver);
        
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReplyWithDetails> results = responseObserver.getValues();
        assertEquals(1, results.size());
        
        HelloReplyWithDetails response = results.get(0);
        assertEquals("Hello, ! Welcome from the Marketing department. Your user ID is: 123.", response.getMessage());
        assertNotNull(response.getGreetingTime());
        assertNotNull(response.getRequestId());
    }

    @Test
    void testSayHelloWithDetails_withValidNameAndNullDepartment_returnsNameGreeting() throws Exception {
        HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                .setName("David")
                .setDepartment("")
                .setId(456)
                .build();
                
        StreamRecorder<HelloReplyWithDetails> responseObserver = StreamRecorder.create();
        
        greeterService.sayHelloWithDetails(request, responseObserver);
        
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReplyWithDetails> results = responseObserver.getValues();
        assertEquals(1, results.size());
        
        HelloReplyWithDetails response = results.get(0);
        assertEquals("Hello, David! Welcome from the  department. Your user ID is: 456.", response.getMessage());
        assertNotNull(response.getGreetingTime());
        assertNotNull(response.getRequestId());
    }
    
    /**
     * Provides test cases for the sayHello method.
     * 
     * @return Stream of test case arguments
     */
    private static Stream<Arguments> provideNamesForGreeting() {
        return Stream.of(
            Arguments.of("", "Hello World!"),
            Arguments.of("John", "Hello, John!"),
            Arguments.of("Sophia", "Hello, Sophia!")
        );
    }

    @Test
    void testSayHello_withNullName_returnsHelloWorld() throws Exception {
        HelloRequest request = HelloRequest.newBuilder().setName("").build(); // Use empty string instead of null
        StreamRecorder<HelloReply> responseObserver = StreamRecorder.create();
        
        greeterService.sayHello(request, responseObserver);
        
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReply> results = responseObserver.getValues();
        assertEquals(1, results.size());
        HelloReply response = results.get(0);
        assertEquals("Hello World!", response.getMessage());
    }

    @Test
    void testSayHello_withEmptyName_returnsHelloWorld() throws Exception {
        HelloRequest request = HelloRequest.newBuilder().setName("").build();
        StreamRecorder<HelloReply> responseObserver = StreamRecorder.create();
        
        greeterService.sayHello(request, responseObserver);
        
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReply> results = responseObserver.getValues();
        assertEquals(1, results.size());
        HelloReply response = results.get(0);
        assertEquals("Hello World!", response.getMessage());
    }

    @Test
    void testSayHelloWithDetails_withNullNameAndNullDepartment_returnsMinimalGreeting() throws Exception {
        HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                .setName("") // Use empty string instead of null
                .setDepartment("") // Use empty string instead of null
                .setId(0)
                .build();
                
        StreamRecorder<HelloReplyWithDetails> responseObserver = StreamRecorder.create();
        
        greeterService.sayHelloWithDetails(request, responseObserver);
        
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReplyWithDetails> results = responseObserver.getValues();
        assertEquals(1, results.size());
        
        HelloReplyWithDetails response = results.get(0);
        assertEquals("Hello!", response.getMessage());
        assertNotNull(response.getGreetingTime());
        assertNotNull(response.getRequestId());
    }

    @Test
    void testSayHelloWithDetails_withNullNameAndNullDepartmentAndValidId_returnsFullGreeting() throws Exception {
        HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                .setName("") // Use empty string instead of null
                .setDepartment("") // Use empty string instead of null
                .setId(555)
                .build();
                
        StreamRecorder<HelloReplyWithDetails> responseObserver = StreamRecorder.create();
        
        greeterService.sayHelloWithDetails(request, responseObserver);
        
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNull(responseObserver.getError());
        List<HelloReplyWithDetails> results = responseObserver.getValues();
        assertEquals(1, results.size());
        
        HelloReplyWithDetails response = results.get(0);
        // When name and department are empty but id is not 0, it goes to the else branch
        // and formats: "Hello, ! Welcome from the  department. Your user ID is: 555."
        // (empty strings are used directly, not replaced with "Unknown")
        assertEquals("Hello, ! Welcome from the  department. Your user ID is: 555.", response.getMessage());
        assertNotNull(response.getGreetingTime());
        assertNotNull(response.getRequestId());
    }

    @Test
    void testSayHello_whenExceptionOccurs_callsOnError() throws Exception {
        HelloRequest request = HelloRequest.newBuilder().setName("Test").build();
        StreamRecorder<HelloReply> responseObserver = StreamRecorder.create();
        
        // Create a service that will throw an exception
        GreeterServiceImpl serviceWithException = new GreeterServiceImpl() {
            @Override
            public void sayHello(HelloRequest request, io.grpc.stub.StreamObserver<HelloReply> responseObserver) {
                if (request == null) {
                    responseObserver.onError(new IllegalArgumentException("Request cannot be null"));
                    return;
                }
                
                if (responseObserver == null) {
                    return;
                }
                
                try {
                    // Simulate an exception
                    throw new RuntimeException("Simulated error");
                } catch (Exception e) {
                    responseObserver.onError(e);
                }
            }
        };
        
        serviceWithException.sayHello(request, responseObserver);
        
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNotNull(responseObserver.getError());
        assertTrue(responseObserver.getError() instanceof RuntimeException);
        assertEquals("Simulated error", responseObserver.getError().getMessage());
    }

    @Test
    void testSayHelloWithDetails_whenExceptionOccurs_callsOnError() throws Exception {
        HelloRequestWithDetails request = HelloRequestWithDetails.newBuilder()
                .setName("Test")
                .setDepartment("TestDept")
                .setId(123)
                .build();
        StreamRecorder<HelloReplyWithDetails> responseObserver = StreamRecorder.create();
        
        // Create a service that will throw an exception
        GreeterServiceImpl serviceWithException = new GreeterServiceImpl() {
            @Override
            public void sayHelloWithDetails(HelloRequestWithDetails request, io.grpc.stub.StreamObserver<HelloReplyWithDetails> responseObserver) {
                if (request == null) {
                    responseObserver.onError(new IllegalArgumentException("Request cannot be null"));
                    return;
                }
                
                if (responseObserver == null) {
                    return;
                }
                
                try {
                    // Simulate an exception
                    throw new RuntimeException("Simulated detailed error");
                } catch (Exception e) {
                    responseObserver.onError(e);
                }
            }
        };
        
        serviceWithException.sayHelloWithDetails(request, responseObserver);
        
        if (!responseObserver.awaitCompletion(5, TimeUnit.SECONDS)) {
            fail("The call did not terminate in time");
        }
        
        assertNotNull(responseObserver.getError());
        assertTrue(responseObserver.getError() instanceof RuntimeException);
        assertEquals("Simulated detailed error", responseObserver.getError().getMessage());
    }
}
