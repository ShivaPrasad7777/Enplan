-- update_package_deleted.sql
-- Sets the deleted flag to true for a given package_id
UPDATE package_tracking SET deleted = true WHERE package_id = ?;
