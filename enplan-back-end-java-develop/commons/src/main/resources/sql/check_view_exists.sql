SELECT COUNT(*)
FROM information_schema.tables
WHERE table_name = ?
  AND table_type IN ('VIEW', 'BASE TABLE');