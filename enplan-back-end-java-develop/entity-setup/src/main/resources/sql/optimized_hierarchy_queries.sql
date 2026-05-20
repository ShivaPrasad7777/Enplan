-- Optimized Hierarchy Queries for Entity Management
-- These queries provide better performance than JPA by using advanced SQL features

-- 1. Get All Root Entities (entities with no parents)
SELECT DISTINCT e.id, e.legalbusinessname, e.entitytype, e.displayname
FROM entity e
LEFT JOIN entity_relationship er ON e.id = er.child_entity_id
WHERE e.isdeleted = false AND er.child_entity_id IS NULL
ORDER BY e.id;

-- 2. Get Entity Count
SELECT COUNT(*) FROM entity WHERE isdeleted = false;

-- 3. Get Entity by Legal Business Name
SELECT id, legalbusinessname, entitytype, displayname 
FROM entity 
WHERE legalbusinessname = ? AND isdeleted = false;

-- 4. Get Children of an Entity
SELECT DISTINCT e.id, e.legalbusinessname, e.entitytype, e.displayname
FROM entity e
INNER JOIN entity_relationship er ON e.id = er.child_entity_id
WHERE er.parent_entity_id = ? AND e.isdeleted = false
ORDER BY e.id;

-- 5. Get Parents of an Entity
SELECT DISTINCT e.id, e.legalbusinessname, e.entitytype, e.displayname
FROM entity e
INNER JOIN entity_relationship er ON e.id = er.parent_entity_id
WHERE er.child_entity_id = ? AND e.isdeleted = false
ORDER BY e.id;

-- 6. OPTIMIZED: Get All Hierarchies with Recursive CTE (Best Performance)
WITH RECURSIVE entity_tree AS (
    -- Base case: get all entities
    SELECT 
        e.id, e.legalbusinessname, e.entitytype, e.displayname,
        er.parent_entity_id, er.child_entity_id,
        0 as depth,
        ARRAY[e.id] as path,
        ARRAY[e.legalbusinessname] as name_path
    FROM entity e
    LEFT JOIN entity_relationship er ON e.id = er.child_entity_id
    WHERE e.isdeleted = false
    
    UNION ALL
    
    -- Recursive case: traverse relationships
    SELECT 
        e.id, e.legalbusinessname, e.entitytype, e.displayname,
        er.parent_entity_id, er.child_entity_id,
        et.depth + 1,
        et.path || e.id,
        et.name_path || e.legalbusinessname
    FROM entity e
    INNER JOIN entity_relationship er ON e.id = er.child_entity_id
    INNER JOIN entity_tree et ON er.parent_entity_id = et.id
    WHERE e.isdeleted = false 
    AND NOT (e.id = ANY(et.path)) -- Prevent cycles
    AND et.depth < 20 -- Limit depth to prevent infinite recursion
),
-- Get all unique entities with their relationships
entity_relationships AS (
    SELECT DISTINCT
        e.id, e.legalbusinessname, e.entitytype, e.displayname,
        er.parent_entity_id, er.child_entity_id
    FROM entity e
    LEFT JOIN entity_relationship er ON e.id = er.child_entity_id OR e.id = er.parent_entity_id
    WHERE e.isdeleted = false
)
SELECT 
    er.id, er.legalbusinessname, er.entitytype, er.displayname,
    er.parent_entity_id, er.child_entity_id,
    COALESCE(et.depth, 0) as depth
FROM entity_relationships er
LEFT JOIN entity_tree et ON er.id = et.id
ORDER BY COALESCE(et.depth, 0), er.id;

-- 7. SIMPLIFIED: Get All Entities and Relationships (Fallback)
SELECT 
    e.id, e.legalbusinessname, e.entitytype, e.displayname,
    er.parent_entity_id, er.child_entity_id
FROM entity e
LEFT JOIN entity_relationship er ON e.id = er.child_entity_id OR e.id = er.parent_entity_id
WHERE e.isdeleted = false
ORDER BY e.id;

-- 8. Get All Relationships
SELECT parent_entity_id, child_entity_id 
FROM entity_relationship;

-- 9. Check for Cycles (entities that appear in both parent and child roles)
SELECT DISTINCT e.id, e.legalbusinessname
FROM entity e
WHERE e.id IN (
    SELECT parent_entity_id FROM entity_relationship
    INTERSECT
    SELECT child_entity_id FROM entity_relationship
)
AND e.isdeleted = false;

-- 10. Get Maximum Hierarchy Depth
WITH RECURSIVE entity_tree AS (
    SELECT 
        e.id, e.legalbusinessname, e.entitytype, e.displayname,
        er.parent_entity_id, er.child_entity_id,
        0 as depth
    FROM entity e
    LEFT JOIN entity_relationship er ON e.id = er.child_entity_id
    WHERE e.isdeleted = false
    
    UNION ALL
    
    SELECT 
        e.id, e.legalbusinessname, e.entitytype, e.displayname,
        er.parent_entity_id, er.child_entity_id,
        et.depth + 1
    FROM entity e
    INNER JOIN entity_relationship er ON e.id = er.child_entity_id
    INNER JOIN entity_tree et ON er.parent_entity_id = et.id
    WHERE e.isdeleted = false 
    AND NOT (e.id = ANY(ARRAY[et.id])) -- Prevent cycles
    AND et.depth < 50 -- Limit depth
)
SELECT MAX(depth) as max_depth FROM entity_tree;
