SELECT
    package_id,
    package_name,
    view_id,
    table_id,
    input_data,
    deleted
FROM package_tracking
WHERE deleted = false;