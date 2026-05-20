/**
 * Retrieves all distinct views from the PostgreSQL database that are present in the `registered_views` table.
 * It fetches the view ID (OID), view name, schema name, and any available description.
 *
 * The query joins system tables `pg_class`, `pg_namespace`, and `pg_description` to gather metadata about views.
 * It filters only views (`relkind = 'v'`) under the 'public' schema.
 *
 * Only views that match (case-insensitively) the names in `registered_views` are included.
 *
 * Descriptions are included if available; otherwise, an empty string is returned.
 *
 * The result is ordered alphabetically by view name.
 */

SELECT DISTINCT
    c.oid AS view_id,
    c.relname AS view_name,
    n.nspname AS schema_name,
    COALESCE(d.description, '') AS description
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN pg_description d ON d.objoid = c.oid AND d.classoid = 'pg_class'::regclass
JOIN registered_views rv ON LOWER(rv.view_name) = LOWER(c.relname)
WHERE c.relkind = 'v'
  AND n.nspname = 'public'
ORDER BY c.relname;
