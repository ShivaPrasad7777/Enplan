/**
 * Creates the registered_views table if it does not already exist.
 * This table stores views that are explicitly registered or tracked by the system.
 *
 * It contains an auto-incrementing ID as the primary key, the name of the registered view,
 * and a timestamp indicating when the view was registered.
 *
 * The created_on field defaults to the current timestamp at the time of insertion.
 */
CREATE TABLE IF NOT EXISTS registered_views (
    id SERIAL PRIMARY KEY,
    view_name VARCHAR(255) NOT NULL,
    table_name VARCHAR(255) NOT NULL,
    created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);