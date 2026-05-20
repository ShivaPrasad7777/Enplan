-- check_package_deleted.sql
-- Returns the deleted flag for a given package_id
SELECT deleted FROM package_tracking WHERE package_id = ?;
