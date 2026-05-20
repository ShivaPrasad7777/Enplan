# Entity Hierarchy API

This document describes the Entity Hierarchy API endpoints that provide hierarchical structure information for entities in the EnPlan system.

## Overview

The Entity Hierarchy API allows you to retrieve the complete hierarchical structure of entities, including their parent-child relationships. The API handles complex scenarios like:

- **Simple hierarchies**: Linear parent-child relationships
- **Converging hierarchies**: Multiple parents pointing to the same child
- **Cyclic relationships**: Circular references (detected and handled gracefully)

## API Endpoints

### Base URL
```
http://localhost:8888/api/entity-hierarchy
```

### 1. Get Entity Hierarchy by ID

Retrieves the complete hierarchical structure for a specific entity using its UUID.

**Endpoint:** `GET /{entityId}`

**Parameters:**
- `entityId` (Long): The unique identifier of the entity

**Response:** `EntityHierarchyDto`

**Example:**
```bash
GET /api/entity-hierarchy/1
```

**Response Structure:**
```json
{
    "id": 1,
    "legalBusinessName": "E4",
    "entityType": "Engineer",
    "displayName": "Tech",
    "children": [],
    "parents": [
        {
            "id": 2,
            "legalBusinessName": "E2",
            "entityType": "Lead",
            "displayName": "Sales",
            "children": [],
            "parents": []
        }
    ]
}
```

### 2. Get Entity Hierarchy by Legal Business Name

Retrieves the complete hierarchical structure for a specific entity using its legal business name.

**Endpoint:** `GET /by-name/{legalBusinessName}`

**Parameters:**
- `legalBusinessName` (String): The legal business name of the entity

**Response:** `EntityHierarchyDto`

**Example:**
```bash
GET /api/entity-hierarchy/by-name/E4
```

### 3. Get All Root Hierarchies

Retrieves hierarchical structures for all root entities (entities with no parents).

**Endpoint:** `GET /roots`

**Response:** `List<EntityHierarchyDto>`

**Example:**
```bash
GET /api/entity-hierarchy/roots
```

### 4. Health Check

Simple health check endpoint for the entity hierarchy service.

**Endpoint:** `GET /health`

**Response:** `String`

**Example:**
```bash
GET /api/entity-hierarchy/health
```

## Data Model

### EntityHierarchyDto

```java
public class EntityHierarchyDto {
    private Long id;                           // Entity ID
    private String legalBusinessName;          // Legal business name
    private String entityType;                 // Type of entity
    private String displayName;                // Display name
    private List<EntityHierarchyDto> children; // Child entities
    private List<EntityHierarchyDto> parents;  // Parent entities
}
```

## Supported Scenarios

### Scenario 1: Simple Hierarchy
```
E1
├── E2
└── E3
```

**API Call:** `GET /api/entity-hierarchy/{E1_ID}`

### Scenario 2: Converging Hierarchy
```
E1
├── E2
│   └── E4
└── E3
    └── E4
```

**API Call:** `GET /api/entity-hierarchy/{E4_ID}`

### Scenario 3: Cyclic Relationships
```
E1
├── E2
│   └── E3
│       └── E1 (cycle detected)
```

**API Call:** `GET /api/entity-hierarchy/{E1_ID}`

**Note:** Cycles are detected and handled gracefully by returning simplified DTOs to prevent infinite recursion.

## Error Handling

### HTTP Status Codes

- **200 OK**: Successful response
- **404 Not Found**: Entity not found
- **500 Internal Server Error**: Server error

### Error Response Format

When an entity is not found:
```json
{
    "timestamp": "2024-01-01T12:00:00",
    "status": 404,
    "error": "Not Found",
    "message": "Entity not found with ID: {entityId}"
}
```

## Database Tables

The API relies on two main database tables:

### 1. `entity` Table
Contains entity information including:
- `id` (BIGINT, Primary Key, Auto-increment)
- `legalBusinessName` (VARCHAR)
- `displayName` (VARCHAR)
- `entityType` (VARCHAR)
- Additional fields for address, configuration, etc.

### 2. `entity_relationship` Table
Contains parent-child relationships:
- `id` (BIGINT, Primary Key, Auto-increment)
- `parent_entity_id` (BIGINT, Foreign Key)
- `child_entity_id` (BIGINT, Foreign Key)

## Performance Considerations

- **Optimized SQL Queries**: Uses PostgreSQL's recursive CTEs for maximum performance
- **Single Query Execution**: Fetches complete hierarchies in one database call
- **Caching**: The service implements caching to avoid recomputing hierarchies for the same entity
- **Cycle Detection**: Efficient cycle detection prevents infinite recursion
- **Fallback Mechanisms**: Automatic fallback to simpler queries if optimized queries fail

## Testing

Run the unit tests to verify the service functionality:

```bash
./gradlew test
```

## Swagger Documentation

The API is documented using Swagger/OpenAPI. Access the Swagger UI at:

```
http://localhost:8888/swagger-ui.html
```

## Dependencies

- Spring Boot 3.0.5
- Spring JDBC (JdbcTemplate)
- PostgreSQL
- Lombok
- Swagger/OpenAPI

## Service Implementation

The API provides a single, optimized JDBC-based service implementation:

### **EntityHierarchyJdbcServiceImpl** (Default)
- **Performance**: Best performance using PostgreSQL recursive CTEs
- **Query Strategy**: Single optimized SQL query with Common Table Expressions
- **Use Case**: Production environments with large datasets
- **Features**: Automatic cycle detection, depth limiting, fallback mechanisms

### Service Configuration

The service is automatically configured as the primary implementation in `ServiceConfig.java`:

```java
@Configuration
public class ServiceConfig {
    
    @Bean
    @Primary
    public EntityHierarchyService entityHierarchyService(EntityHierarchyJdbcServiceImpl jdbcService) {
        return jdbcService;
    }
}
```

## Configuration

```properties
# Database
spring.datasource.url=jdbc:postgresql://172.16.20.116:5432/EnPlan2
spring.datasource.username=postgres
spring.datasource.password=admin

# Server
server.port=8888

# Logging
logging.level.com.iqg.enplan.entitysetup=DEBUG
```
