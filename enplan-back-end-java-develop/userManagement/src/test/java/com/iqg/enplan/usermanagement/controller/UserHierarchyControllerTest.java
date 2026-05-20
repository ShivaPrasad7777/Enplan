package com.iqg.enplan.usermanagement.controller;

import com.iqg.enplan.usermanagement.dto.UserHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserReportingHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserDottedProjectManagerHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserCombinedHierarchyDto;
import com.iqg.enplan.usermanagement.service.UserHierarchyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

/**
 * Comprehensive unit tests for UserHierarchyController.
 * Tests all endpoints, error scenarios, and edge cases to achieve 100% code coverage.
 */
@ExtendWith(MockitoExtension.class)
class UserHierarchyControllerTest {

    @Mock
    private UserHierarchyService userHierarchyService;

    @InjectMocks
    private UserHierarchyController controller;

    private UserReportingHierarchyDto sampleReportingHierarchy;
    private UserDottedProjectManagerHierarchyDto sampleDottedHierarchy;
    private UserCombinedHierarchyDto sampleCombinedHierarchy;

    @BeforeEach
    void setUp() {
        sampleReportingHierarchy = UserReportingHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .build();

        sampleDottedHierarchy = UserDottedProjectManagerHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .dottedProjectManager(new ArrayList<>())
                .build();

        sampleCombinedHierarchy = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
    }

    // ==================== getUserReportingHierarchy Tests ====================

    @Test
    @DisplayName("Test getUserReportingHierarchy - Success")
    void getUserReportingHierarchy_Success() {
        // Arrange
        when(userHierarchyService.getUserReportingHierarchySimplified(1L))
                .thenReturn(sampleReportingHierarchy);

        // Act
        ResponseEntity<UserReportingHierarchyDto> response = controller.getUserReportingHierarchy(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(sampleReportingHierarchy, response.getBody());
        verify(userHierarchyService).getUserReportingHierarchySimplified(1L);
    }

    @Test
    @DisplayName("Test getUserReportingHierarchy - Null User ID")
    void getUserReportingHierarchy_NullUserId() {
        // Act
        ResponseEntity<UserReportingHierarchyDto> response = controller.getUserReportingHierarchy(null);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNull(response.getBody());
        verify(userHierarchyService, never()).getUserReportingHierarchySimplified(anyLong());
    }

    @Test
    @DisplayName("Test getUserReportingHierarchy - User Not Found")
    void getUserReportingHierarchy_UserNotFound() {
        // Arrange
        when(userHierarchyService.getUserReportingHierarchySimplified(999L))
                .thenReturn(null);

        // Act
        ResponseEntity<UserReportingHierarchyDto> response = controller.getUserReportingHierarchy(999L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNull(response.getBody());
        verify(userHierarchyService).getUserReportingHierarchySimplified(999L);
    }

    @Test
    @DisplayName("Test getUserReportingHierarchy - IllegalArgumentException")
    void getUserReportingHierarchy_IllegalArgumentException() {
        // Arrange
        when(userHierarchyService.getUserReportingHierarchySimplified(999L))
                .thenThrow(new IllegalArgumentException("User not found"));

        // Act
        ResponseEntity<UserReportingHierarchyDto> response = controller.getUserReportingHierarchy(999L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNull(response.getBody());
        verify(userHierarchyService).getUserReportingHierarchySimplified(999L);
    }

    @Test
    @DisplayName("Test getUserReportingHierarchy - General Exception")
    void getUserReportingHierarchy_GeneralException() {
        // Arrange
        when(userHierarchyService.getUserReportingHierarchySimplified(1L))
                .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<UserReportingHierarchyDto> response = controller.getUserReportingHierarchy(1L);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNull(response.getBody());
        verify(userHierarchyService).getUserReportingHierarchySimplified(1L);
    }

    // ==================== getAllReportingHierarchies Tests ====================

    @Test
    @DisplayName("Test getAllReportingHierarchies - Success")
    void getAllReportingHierarchies_Success() {
        // Arrange
        List<UserReportingHierarchyDto> hierarchies = Arrays.asList(sampleReportingHierarchy);
        when(userHierarchyService.getAllReportingHierarchiesSimplified()).thenReturn(hierarchies);

        // Act
        ResponseEntity<List<UserReportingHierarchyDto>> response = controller.getAllReportingHierarchies();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(hierarchies, response.getBody());
        assertEquals(1, response.getBody().size());
        verify(userHierarchyService).getAllReportingHierarchiesSimplified();
    }

    @Test
    @DisplayName("Test getAllReportingHierarchies - Empty List")
    void getAllReportingHierarchies_EmptyList() {
        // Arrange
        when(userHierarchyService.getAllReportingHierarchiesSimplified()).thenReturn(new ArrayList<>());

        // Act
        ResponseEntity<List<UserReportingHierarchyDto>> response = controller.getAllReportingHierarchies();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isEmpty());
        verify(userHierarchyService).getAllReportingHierarchiesSimplified();
    }

    // ==================== getUserDottedProjectManagerHierarchy Tests ====================

    @Test
    @DisplayName("Test getUserDottedProjectManagerHierarchy - Success")
    void getUserDottedProjectManagerHierarchy_Success() {
        // Arrange
        when(userHierarchyService.getUserDottedProjectManagerHierarchySimplified(1L))
                .thenReturn(sampleDottedHierarchy);

        // Act
        ResponseEntity<UserDottedProjectManagerHierarchyDto> response = 
                controller.getUserDottedProjectManagerHierarchy(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(sampleDottedHierarchy, response.getBody());
        verify(userHierarchyService).getUserDottedProjectManagerHierarchySimplified(1L);
    }

    @Test
    @DisplayName("Test getUserDottedProjectManagerHierarchy - Null User ID")
    void getUserDottedProjectManagerHierarchy_NullUserId() {
        // Act
        ResponseEntity<UserDottedProjectManagerHierarchyDto> response = 
                controller.getUserDottedProjectManagerHierarchy(null);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNull(response.getBody());
        verify(userHierarchyService, never()).getUserDottedProjectManagerHierarchySimplified(anyLong());
    }

    @Test
    @DisplayName("Test getUserDottedProjectManagerHierarchy - User Not Found")
    void getUserDottedProjectManagerHierarchy_UserNotFound() {
        // Arrange
        when(userHierarchyService.getUserDottedProjectManagerHierarchySimplified(999L))
                .thenReturn(null);

        // Act
        ResponseEntity<UserDottedProjectManagerHierarchyDto> response = 
                controller.getUserDottedProjectManagerHierarchy(999L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNull(response.getBody());
        verify(userHierarchyService).getUserDottedProjectManagerHierarchySimplified(999L);
    }

    @Test
    @DisplayName("Test getUserDottedProjectManagerHierarchy - IllegalArgumentException")
    void getUserDottedProjectManagerHierarchy_IllegalArgumentException() {
        // Arrange
        when(userHierarchyService.getUserDottedProjectManagerHierarchySimplified(999L))
                .thenThrow(new IllegalArgumentException("User not found"));

        // Act
        ResponseEntity<UserDottedProjectManagerHierarchyDto> response = 
                controller.getUserDottedProjectManagerHierarchy(999L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNull(response.getBody());
        verify(userHierarchyService).getUserDottedProjectManagerHierarchySimplified(999L);
    }

    @Test
    @DisplayName("Test getUserDottedProjectManagerHierarchy - General Exception")
    void getUserDottedProjectManagerHierarchy_GeneralException() {
        // Arrange
        when(userHierarchyService.getUserDottedProjectManagerHierarchySimplified(1L))
                .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<UserDottedProjectManagerHierarchyDto> response = 
                controller.getUserDottedProjectManagerHierarchy(1L);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNull(response.getBody());
        verify(userHierarchyService).getUserDottedProjectManagerHierarchySimplified(1L);
    }

    // ==================== getAllDottedProjectManagerHierarchies Tests ====================

    @Test
    @DisplayName("Test getAllDottedProjectManagerHierarchies - Success")
    void getAllDottedProjectManagerHierarchies_Success() {
        // Arrange
        List<UserDottedProjectManagerHierarchyDto> hierarchies = Arrays.asList(sampleDottedHierarchy);
        when(userHierarchyService.getAllDottedProjectManagerHierarchiesSimplified()).thenReturn(hierarchies);

        // Act
        ResponseEntity<List<UserDottedProjectManagerHierarchyDto>> response = 
                controller.getAllDottedProjectManagerHierarchies();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(hierarchies, response.getBody());
        assertEquals(1, response.getBody().size());
        verify(userHierarchyService).getAllDottedProjectManagerHierarchiesSimplified();
    }

    @Test
    @DisplayName("Test getAllDottedProjectManagerHierarchies - Empty List")
    void getAllDottedProjectManagerHierarchies_EmptyList() {
        // Arrange
        when(userHierarchyService.getAllDottedProjectManagerHierarchiesSimplified())
                .thenReturn(new ArrayList<>());

        // Act
        ResponseEntity<List<UserDottedProjectManagerHierarchyDto>> response = 
                controller.getAllDottedProjectManagerHierarchies();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isEmpty());
        verify(userHierarchyService).getAllDottedProjectManagerHierarchiesSimplified();
    }

    // ==================== getAllUsersWithBothHierarchies Tests ====================

    @Test
    @DisplayName("Test getAllUsersWithBothHierarchies - Success")
    void getAllUsersWithBothHierarchies_Success() {
        // Arrange
        List<UserCombinedHierarchyDto> hierarchies = Arrays.asList(sampleCombinedHierarchy);
        when(userHierarchyService.getAllUsersWithBothHierarchiesSimplified()).thenReturn(hierarchies);

        // Act
        ResponseEntity<List<UserCombinedHierarchyDto>> response = 
                controller.getAllUsersWithBothHierarchies();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(hierarchies, response.getBody());
        assertEquals(1, response.getBody().size());
        verify(userHierarchyService).getAllUsersWithBothHierarchiesSimplified();
    }

    @Test
    @DisplayName("Test getAllUsersWithBothHierarchies - Empty List")
    void getAllUsersWithBothHierarchies_EmptyList() {
        // Arrange
        when(userHierarchyService.getAllUsersWithBothHierarchiesSimplified())
                .thenReturn(new ArrayList<>());

        // Act
        ResponseEntity<List<UserCombinedHierarchyDto>> response = 
                controller.getAllUsersWithBothHierarchies();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isEmpty());
        verify(userHierarchyService).getAllUsersWithBothHierarchiesSimplified();
    }

    // ==================== getTableInfo Tests ====================

    @Test
    @DisplayName("Test getTableInfo - Success")
    void getTableInfo_Success() {
        // Arrange
        when(userHierarchyService.getTotalUserCount()).thenReturn(10L);
        when(userHierarchyService.getSelfReportingCount()).thenReturn(1L);
        when(userHierarchyService.getUsersWithDottedLineCount()).thenReturn(5L);
        when(userHierarchyService.getUsersWithReportingManagerCount()).thenReturn(8L);

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getTableInfo();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Table structure check", response.getBody().get("message"));
        assertNotNull(response.getBody().get("timestamp"));
        assertEquals(10L, response.getBody().get("totalUsers"));
        assertEquals(1L, response.getBody().get("selfReportingCount"));
        assertEquals(5L, response.getBody().get("usersWithDottedLine"));
        assertEquals(8L, response.getBody().get("usersWithReportingManager"));
        assertEquals("success", response.getBody().get("status"));
        verify(userHierarchyService).getTotalUserCount();
        verify(userHierarchyService).getSelfReportingCount();
        verify(userHierarchyService).getUsersWithDottedLineCount();
        verify(userHierarchyService).getUsersWithReportingManagerCount();
    }

    @Test
    @DisplayName("Test getTableInfo - Exception")
    void getTableInfo_Exception() {
        // Arrange
        when(userHierarchyService.getTotalUserCount())
                .thenThrow(new RuntimeException("Database connection failed"));

        // Act
        ResponseEntity<Map<String, Object>> response = controller.getTableInfo();

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Table structure check", response.getBody().get("message"));
        assertNotNull(response.getBody().get("timestamp"));
        assertEquals("error", response.getBody().get("status"));
        assertEquals("Database connection failed", response.getBody().get("error"));
        verify(userHierarchyService).getTotalUserCount();
    }

    // ==================== health Tests ====================

    @Test
    @DisplayName("Test health - Success")
    void health_Success() {
        // Act
        ResponseEntity<String> response = controller.health();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("User Hierarchy Service is running - user_management table", response.getBody());
    }

    // ==================== Edge Cases ====================

    @Test
    @DisplayName("Test getUserReportingHierarchy - Zero ID")
    void getUserReportingHierarchy_ZeroId() {
        // Arrange
        when(userHierarchyService.getUserReportingHierarchySimplified(0L))
                .thenReturn(null);

        // Act
        ResponseEntity<UserReportingHierarchyDto> response = controller.getUserReportingHierarchy(0L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(userHierarchyService).getUserReportingHierarchySimplified(0L);
    }

    @Test
    @DisplayName("Test getUserReportingHierarchy - Negative ID")
    void getUserReportingHierarchy_NegativeId() {
        // Arrange
        when(userHierarchyService.getUserReportingHierarchySimplified(-1L))
                .thenThrow(new IllegalArgumentException("Invalid user ID"));

        // Act
        ResponseEntity<UserReportingHierarchyDto> response = controller.getUserReportingHierarchy(-1L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(userHierarchyService).getUserReportingHierarchySimplified(-1L);
    }

    @Test
    @DisplayName("Test getAllReportingHierarchies - Large List")
    void getAllReportingHierarchies_LargeList() {
        // Arrange
        List<UserReportingHierarchyDto> largeList = new ArrayList<>();
        for (int i = 0; i < 100; i++) {
            largeList.add(UserReportingHierarchyDto.builder()
                    .id((long) i)
                    .firstName("User" + i)
                    .lastName("Test")
                    .fullName("User" + i + " Test")
                    .role("Role" + i)
                    .department("Dept" + i)
                    .reportingManager(new ArrayList<>())
                    .build());
        }
        when(userHierarchyService.getAllReportingHierarchiesSimplified()).thenReturn(largeList);

        // Act
        ResponseEntity<List<UserReportingHierarchyDto>> response = controller.getAllReportingHierarchies();

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(100, response.getBody().size());
        verify(userHierarchyService).getAllReportingHierarchiesSimplified();
    }
}

