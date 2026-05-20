# User Hierarchy API - user_management Table Specific

This document describes the User Hierarchy API endpoints that provide hierarchical structure information for users from the **user_management** table in the EnPlan system.

## Overview

The User Hierarchy API allows you to retrieve the complete hierarchical structure of users based on:
- **Reporting Manager**: Hierarchical relationships based on the `reportingmanager` column
- **Dotted/Project Manager**: Hierarchical relationships based on the `dottedorprojectmanager` column

**Important**: Users where `selfreporting = true` are automatically excluded from all hierarchy queries.

**Key Feature**: All APIs return **complete user_management table fields** including:
- `id`, `firstname`, `lastname`, `fullName`
- `emailid`, `role`, `department`
- `phonenumber`, `status`, `isenabled`
- Hierarchy relationships

## API Endpoints

### Base URL
```
http://localhost:8881/api/user-hierarchy
```

## Reporting Manager Hierarchy

### 1. Get User Reporting Hierarchy by ID

Retrieves the complete reporting hierarchy for a specific user using its ID from user_management table.

**Endpoint:** `GET /reporting/user/{userId}`

**Parameters:**
- `userId` (Long): The unique identifier of the user from user_management table

**Response:** `UserHierarchyDto` with all user_management fields

**Example:**
```bash
GET /api/user-hierarchy/reporting/user/1
```

**Response Structure:**
```json
{
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "emailId": "john.doe@example.com",
    "role": "Manager",
    "department": "Engineering",
    "phoneNumber": "+1234567890",
    "status": "Active",
    "isEnabled": true,
    "reportingManager": [
        {
            "id": 2,
            "firstName": "Jane",
            "lastName": "Smith",
            "fullName": "Jane Smith",
            "emailId": "jane.smith@example.com",
            "role": "Director",
            "department": "Engineering",
            "phoneNumber": "+1234567891",
            "status": "Active",
            "isEnabled": true,
            "reportingManager": [],
            "directReports": [],
            "dottedProjectManager": [],
            "dottedProjectReports": []
        }
    ],
    "directReports": [
        {
            "id": 3,
            "firstName": "Bob",
            "lastName": "Johnson",
            "fullName": "Bob Johnson",
            "emailId": "bob.johnson@example.com",
            "role": "Developer",
            "department": "Engineering",
            "phoneNumber": "+1234567892",
            "status": "Active",
            "isEnabled": true,
            "reportingManager": [],
            "directReports": [],
            "dottedProjectManager": [],
            "dottedProjectReports": []
        }
    ],
    "dottedProjectManager": [],
    "dottedProjectReports": []
}
```

### 2. Get User Reporting Hierarchy by Email

Retrieves the complete reporting hierarchy for a specific user using email ID.

**Endpoint:** `GET /reporting/email/{emailId}`

**Parameters:**
- `emailId` (String): The email ID of the user from user_management table

**Response:** `UserHierarchyDto` with all user_management fields

**Example:**
```bash
GET /api/user-hierarchy/reporting/email/john.doe@example.com
```

### 3. Get All Root Reporting Hierarchies

Retrieves hierarchical structures for all root users (users with no reporting manager).

**Endpoint:** `GET /reporting/roots`

**Response:** `List<UserHierarchyDto>` with all user_management fields

**Example:**
```bash
GET /api/user-hierarchy/reporting/roots
```

### 4. Get All Reporting Hierarchies

Retrieves hierarchical structures for all users with their reporting manager relationships.

**Endpoint:** `GET /reporting/all`

**Response:** `List<UserHierarchyDto>` with all user_management fields

**Example:**
```bash
GET /api/user-hierarchy/reporting/all
```

## Dotted/Project Manager Hierarchy

### 5. Get User Dotted/Project Manager Hierarchy by ID

Retrieves the complete dotted/project manager hierarchy for a specific user using its ID.

**Endpoint:** `GET /dotted-project-manager/user/{userId}`

**Parameters:**
- `userId` (Long): The unique identifier of the user from user_management table

**Response:** `UserHierarchyDto` with all user_management fields

**Example:**
```bash
GET /api/user-hierarchy/dotted-project-manager/user/1
```

### 6. Get User Dotted/Project Manager Hierarchy by Email

Retrieves the complete dotted/project manager hierarchy for a specific user using email ID.

**Endpoint:** `GET /dotted-project-manager/email/{emailId}`

**Parameters:**
- `emailId` (String): The email ID of the user from user_management table

**Response:** `UserHierarchyDto` with all user_management fields

**Example:**
```bash
GET /api/user-hierarchy/dotted-project-manager/email/john.doe@example.com
```

### 7. Get All Root Dotted/Project Manager Hierarchies

Retrieves hierarchical structures for all root users (users with no dotted/project manager).

**Endpoint:** `GET /dotted-project-manager/roots`

**Response:** `List<UserHierarchyDto>` with all user_management fields

**Example:**
```bash
GET /api/user-hierarchy/dotted-project-manager/roots
```

### 8. Get All Dotted/Project Manager Hierarchies

Retrieves hierarchical structures for all users with their dotted/project manager relationships.

**Endpoint:** `GET /dotted-project-manager/all`

**Response:** `List<UserHierarchyDto>` with all user_management fields

**Example:**
```bash
GET /api/user-hierarchy/dotted-project-manager/all
```

## Health Check

### 9. Health Check

Simple health check endpoint for the user hierarchy service.

**Endpoint:** `GET /health`

**Response:** `String`

**Example:**
```bash
GET /api/user-hierarchy/health
```

## Data Model

### UserHierarchyDto

Complete DTO with all user_management table fields:

```java
public class UserHierarchyDto {
    private Long id;                              // User ID
    private String firstName;                     // First name
    private String lastName;                      // Last name
    private String fullName;                       // First name + Last name
    private String emailId;                        // Email ID (indexed)
    private String role;                           // Role
    private String department;                     // Department
    private String phoneNumber;                    // Phone number
    private String status;                         // Status
    private Boolean isEnabled;                     // Is enabled flag
    
    // Reporting Manager Hierarchy
    private List<UserHierarchyDto> reportingManager;  // Parent(s) in reporting hierarchy
    private List<UserHierarchyDto> directReports;      // Children in reporting hierarchy
    
    // Dotted/Project Manager Hierarchy
    private List<UserHierarchyDto> dottedProjectManager;  // Parent(s) in dotted/project manager hierarchy
    private List<UserHierarchyDto> dottedProjectReports;  // Children in dotted/project manager hierarchy
}
```

## Database Table: user_management

The API uses the `user_management` table with the following key columns:

### Primary Fields
- `id` (SERIAL, Primary Key)
- `firstname` (VARCHAR 100)
- `lastname` (VARCHAR 100)
- `emailid` (VARCHAR 255, Indexed)
- `role` (VARCHAR 100)
- `department` (VARCHAR 100)
- `phonenumber` (VARCHAR 30)

### Hierarchy Fields
- `reportingmanager` (VARCHAR 100) - Used for reporting hierarchy
- `dottedorprojectmanager` (VARCHAR 100) - Used for dotted/project manager hierarchy
- `selfreporting` (BOOLEAN) - If true, user is excluded from hierarchies

### Status Fields
- `status` (VARCHAR 20)
- `isenabled` (BOOLEAN)

### Additional Fields (Available in table but not in DTO)
- `regions`, `countries`, `divisions`, `groups`, `departments`, `class`, `subClass` (JSON)
- `permissions` (JSON)
- `createdat`, `lastupdatedat` (TIMESTAMP)
- `createdby`, `lastupdatedby`, `transferedby`, `transferedto` (VARCHAR 100)
- `transfereddate` (TIMESTAMP)

## Business Rules

1. **Self-Reporting Exclusion**: Users where `selfreporting = true` are automatically excluded from all hierarchy queries.

2. **Parent Matching**: The system matches parent references by:
   - First trying to parse as a numeric ID
   - If not numeric, matching by email ID (`emailid` column)
   - If not found by email, matching by display name (firstname + lastname)

3. **Hierarchy Types**:
   - **Reporting Hierarchy**: Based on `reportingmanager` column
     - Parents stored in `reportingManager` field
     - Children stored in `directReports` field
   - **Dotted/Project Manager Hierarchy**: Based on `dottedorprojectmanager` column
     - Parents stored in `dottedProjectManager` field
     - Children stored in `dottedProjectReports` field

4. **Complete Data**: All APIs return full user_management table details, not just hierarchy relationships.

## Error Handling

### HTTP Status Codes

- **200 OK**: Successful response
- **400 Bad Request**: Invalid request (e.g., null user ID or email)
- **404 Not Found**: User not found
- **500 Internal Server Error**: Server error

## Swagger Documentation

The API is documented using Swagger/OpenAPI. Access the Swagger UI at:

```
http://localhost:8881/swagger-ui.html
```

## Architecture

### Service Layer Architecture

1. **GenericHierarchyService** (in `commons` module)
   - Reusable service for building hierarchies from any table
   - Works with generic DTOs
   - Can be used by other microservices

2. **UserHierarchyService** (in `userManagement` module)
   - User-specific service that wraps GenericHierarchyService
   - Converts generic DTOs to user-specific DTOs
   - Fetches complete user_management table fields
   - Handles email-based lookups

3. **UserHierarchyController** (in `userManagement` module)
   - REST endpoints specific to user_management table
   - Returns UserHierarchyDto with all user fields
   - Supports both ID and email-based lookups

### Key Benefits

- **Reusability**: GenericHierarchyService in commons can be used by other microservices
- **Specificity**: UserHierarchyService provides user_management table-specific functionality
- **Complete Data**: All APIs return full user details, not just hierarchy relationships
- **Flexibility**: Supports both ID and email-based lookups

## Dependencies

- Spring Boot 3.0.5
- Spring JDBC (JdbcTemplate)
- PostgreSQL
- Lombok
- Swagger/OpenAPI
- Commons module (for reusable GenericHierarchyService)

## Example Use Cases

### 1. Get a user's complete reporting chain
```bash
GET /api/user-hierarchy/reporting/user/5
```
Returns the user with ID 5, their reporting manager, and all direct reports with complete user details.

### 2. Find all top-level managers
```bash
GET /api/user-hierarchy/reporting/roots
```
Returns all users who have no reporting manager (top of the hierarchy).

### 3. Get user hierarchy by email
```bash
GET /api/user-hierarchy/reporting/email/john.doe@example.com
```
Useful when you only have the email address.

### 4. Get dotted line relationships
```bash
GET /api/user-hierarchy/dotted-project-manager/user/10
```
Returns the user's dotted/project manager relationships, which may differ from reporting hierarchy.
