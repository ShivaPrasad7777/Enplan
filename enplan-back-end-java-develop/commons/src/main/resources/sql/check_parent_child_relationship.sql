SELECT COUNT(*)
FROM view_relationship
WHERE parent_view_name = ?
  AND child_view_name = ?;