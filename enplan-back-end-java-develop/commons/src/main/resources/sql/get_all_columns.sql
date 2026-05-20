SELECT DISTINCT ON (a.attnum)
    a.attnum AS column_id,
    a.attname AS column_name,
    pg_catalog.format_type(a.atttypid, a.atttypmod) AS data_type,
    NOT a.attnotnull AS nullable,
    EXISTS (
        SELECT 1
        FROM pg_index i
        WHERE i.indrelid = c.oid
          AND a.attnum = ANY(i.indkey)
          AND i.indisprimary
    ) AS primary_key,
    CASE
        WHEN t.typcategory = 'S' AND a.atttypmod > 4 THEN a.atttypmod - 4
        ELSE NULL
    END AS length,
    CASE
        WHEN t.typcategory = 'N' AND a.atttypmod > 4 THEN ((a.atttypmod - 4) >> 16) & 65535
        ELSE NULL
    END AS precision,
    CASE
        WHEN t.typcategory = 'N' AND a.atttypmod > 4 THEN (a.atttypmod - 4) & 65535
        ELSE NULL
    END AS scale
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
JOIN pg_attribute a ON a.attrelid = c.oid
JOIN pg_type t ON t.oid = a.atttypid
WHERE c.relkind = 'r'
  AND n.nspname = 'public'
  AND c.relname = ?        -- Filter by table name
  AND a.attnum > 0
  AND NOT a.attisdropped
ORDER BY a.attnum;