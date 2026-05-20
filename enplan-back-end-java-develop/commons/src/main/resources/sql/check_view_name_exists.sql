SELECT COUNT(*)
FROM view_relationship
WHERE parent_view_name = ? OR child_view_name = ?;
