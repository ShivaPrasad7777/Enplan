/**
 * Inserts a new view entry into the registered_views table.
 *
 * The view_name is provided as a parameter, and the created_on timestamp
 * is automatically set to the current time using NOW().
 *
 * This ensures that the view is tracked along with the time it was registered.
 */
INSERT INTO registered_views (view_name, table_name, created_on) VALUES (?, ?, NOW());